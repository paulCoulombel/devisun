import { prisma } from '@/lib/prisma'
import { AllRetriesFailedError } from '@/server/errors'
import { EnedisConsumptionResponse } from '@/server/routers/enedis/enedis.schema'
import { Tuple } from '@/type-helpers'
import { TRPCError } from '@trpc/server'
import {
  addDays,
  eachDayOfInterval,
  eachMinuteOfInterval,
  format,
  getHours,
  getMinutes,
  isBefore,
  isSameDay,
  set,
  setHours,
  startOfMonth,
  subYears,
} from 'date-fns'
import { gunzipSync, gzipSync } from 'zlib'
import { fetchWithRetry } from '../fetchWithRetry'
import { EnedisAuthorizationToken } from './authorizationToken'
import { exitOrLockEnedis, unlockEnedis } from './redisLock'

/**
 * This function will fetch the real consumption data of a guest using Enedis' DataConnect service.
 * It will use the existing guest fake data to fill holes in the real consumption data.
 * Finally, it will update the guest's consumption data in the database.
 */
export const updateGuestConsumptionWithDataConnectHandler = async ({
  input: { usagePointId },
}: {
  input: { usagePointId: string }
}) => {
  /** The base weight for a missing data point ( an hourly consumption value) */
  const BASE_MISSING_DATA_WEIGHT = 1
  /** The additional weight for each consecutive missing data point */
  const CONSECUTIVE_MISSING_DATA_STEP = 0.1
  const ONE_DAY_OF_MISSING_DATA_WEIGHT =
    (24 *
      (BASE_MISSING_DATA_WEIGHT +
        (23 * CONSECUTIVE_MISSING_DATA_STEP + BASE_MISSING_DATA_WEIGHT))) /
    2
  /** The limit of missing data beyond which we'll consider that not enough data was available, and that we should use dataconsoelec instead */
  const MISSING_DATA_WEIGHT_LIMIT = 21 * ONE_DAY_OF_MISSING_DATA_WEIGHT
  const existingGuest = await prisma.guest.findUnique({
    where: { usagePointId },
    select: { consumptionCounterWithWeight: true, hourlyConsumption: true },
  })
  if (!existingGuest) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: `No guest found with usagePointId ${usagePointId}`,
    })
  }
  if (existingGuest.consumptionCounterWithWeight < MISSING_DATA_WEIGHT_LIMIT) {
    // The guest already has real consumption data, we don't need to update it.
    return
  }

  await exitOrLockEnedis()

  const authorizationToken = await EnedisAuthorizationToken.getOrCreate().catch(
    async (error) => {
      console.error('Error while fetching Enedis access token', error)
      await unlockEnedis()
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Error while interacting with Enedis API',
      })
    },
  )

  const REQUEST_HEADERS = {
    Authorization: `Bearer ${authorizationToken}`,
    Accept: 'application/json',
    'User-Agent': 'Devisun/1.0',
  }

  /** We can get a maximum of 7 days of consumption data per call. */
  const MAX_DAYS_IN_ONE_REQUEST = 7
  /** We will fetch 8 requests at a time to be sure to respect the rate limit of 10 requests per second */
  const CHUNK_SIZE = 8
  const START_OF_PERIOD = setHours(subYears(startOfMonth(new Date()), 1), 12)
  const END_OF_PERIOD = setHours(startOfMonth(new Date()), 12)

  const fetchingDays = eachDayOfInterval({
    start: START_OF_PERIOD,
    end: END_OF_PERIOD,
  }).filter((date, i) => i % MAX_DAYS_IN_ONE_REQUEST === 0)

  const fetchingFunctions = fetchingDays.map((startDate) => {
    const endDate = isBefore(
      addDays(startDate, MAX_DAYS_IN_ONE_REQUEST),
      END_OF_PERIOD,
    )
      ? addDays(startDate, MAX_DAYS_IN_ONE_REQUEST)
      : END_OF_PERIOD

    return async () =>
      await fetchWithRetry<EnedisConsumptionResponse>(
        `${process.env.ENEDIS_BASE_URL}/metering_data_clc/v5/consumption_load_curve?${new URLSearchParams(
          {
            start: format(startDate, 'yyyy-MM-dd'),
            end: format(endDate, 'yyyy-MM-dd'),
            usage_point_id: usagePointId,
          },
        )}`,
        {
          headers: REQUEST_HEADERS,
        },
      )
        .then((response) => ({ data: response.data, startDate, endDate }))
        .catch(async (error) => {
          //The request failed, probably because the no data is available for this period. We return an empty consumption data, that will be replaced by the fake consumption data later on.
          if (error instanceof AllRetriesFailedError) {
            console.error(error.message + '\n')
            return {
              data: {
                meter_reading: {
                  usage_point_id: usagePointId,
                  interval_reading: [
                    {
                      date: startDate.toISOString(),
                      value: '0',
                      interval_length: 'PT60M',
                    },
                  ],
                },
              } as EnedisConsumptionResponse,
              startDate,
              endDate,
            }
          }
          // We don't expect any other error to happen, so we log it and throw a generic error.
          console.error(
            "Unexpected error when fetching consumption data from Enedis' DataConnect",
            error,
          )
          await unlockEnedis()
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Unexpected Error while interacting with Enedis API',
          })
        })
  })

  /**
   * We ensure to respect the rate limit of 10 requests per second by splitting the fetchingPromises into chunks,
   * each chunk being fetched with a Promise.all
   */
  let promisesChunks: Array<
    () => Promise<{ data: EnedisConsumptionResponse }>
  >[] = []
  for (let i = 0; i < fetchingFunctions.length; i += CHUNK_SIZE) {
    const endIndex = Math.min(i + CHUNK_SIZE, fetchingFunctions.length)
    promisesChunks.push(fetchingFunctions.slice(i, endIndex))
  }

  /** This array contains the guest fake hourly consumption data, used to fill holes in the real consumption data */
  const guestFakeHourlyConsumption = JSON.parse(
    gunzipSync(existingGuest.hourlyConsumption).toString('utf8'),
  ) as { date: string; consumption: Tuple<number, 24> }[]
  /** This array will contain the guest real consumption data. */
  const guestHourlyConsumption: {
    date: Date
    consumption: Tuple<number, 24>
  }[] = []

  /** This variable will contain the total weight of missing data points in all the queries */
  let totalMissingDataWeight = 0
  let chunkCount = 1
  let totalMissingHoursCount = 0
  for (const promisesChunk of promisesChunks) {
    const responses = await Promise.all([
      ...promisesChunk.map((fetchingFunction) => fetchingFunction()),
      setTimeout(() => {}, 1200), // To make sure that at least 1 second has passed before the next chunk of requests is sent.
    ])
    for (const response of responses.slice(0, -1) as {
      data: EnedisConsumptionResponse
      startDate: Date
      endDate: Date
    }[]) {
      const interval_type =
        response.data.meter_reading.interval_reading[0].interval_length

      const mergingFunctionsMap = {
        PT30M: getHourlyConsumptionFrom30MinutesInterval,
        PT15M: getHourlyConsumptionFrom15MinutesInterval,
        PT60M: getHourlyConsumptionFrom60MinutesInterval,
      }

      if (!Object.keys(mergingFunctionsMap).includes(interval_type)) {
        console.error(
          `Unsupported interval type: ${interval_type} for usage point ${usagePointId}`,
        )
        await unlockEnedis()
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Unsupported interval type: ${interval_type}`,
        })
      }

      const { hourlyConsumptions, missingDataWeight, missingHoursCount } =
        mergingFunctionsMap[interval_type as keyof typeof mergingFunctionsMap]({
          startOfFetchingPeriod: response.startDate,
          endOfFetchingPeriod: response.endDate,
          rawConsumption: response.data.meter_reading.interval_reading,
          guestFakeHourlyConsumption,
          missingDataConfig: {
            base_missing_data_weight: BASE_MISSING_DATA_WEIGHT,
            consecutive_missing_data_step: CONSECUTIVE_MISSING_DATA_STEP,
          },
        })
      totalMissingDataWeight += missingDataWeight
      totalMissingHoursCount += missingHoursCount
      // Now we can group the hourly consumptions by day
      const hourlyConsumptionsGroupedByDay =
        groupHourlyConsumptionsByDay(hourlyConsumptions)

      // We add the hourly consumptions of this response, grouped by day, to the guestHourlyConsumption array
      guestHourlyConsumption.push(...hourlyConsumptionsGroupedByDay)
    }
    chunkCount++
  }

  await unlockEnedis()
  // Finally, the guestHourlyConsumption array contains the real consumption data
  // of the guest for the past year, with holes filled with the fake consumption data.
  // We can now update the guest in the database.
  const guestHourlyConsumptionJson = JSON.stringify(guestHourlyConsumption)
  const guestHourlyConsumptionBuffer = gzipSync(guestHourlyConsumptionJson)
  const compressedGuestHourlyConsumption = new Uint8Array(
    guestHourlyConsumptionBuffer,
  )

  await prisma.guest.update({
    where: { usagePointId },
    data: {
      hourlyConsumption: compressedGuestHourlyConsumption,
      consumptionCounterWithWeight: totalMissingDataWeight,
      daysWithNoConsumptionCount: totalMissingHoursCount / 24,
    },
  })
  if (totalMissingDataWeight > MISSING_DATA_WEIGHT_LIMIT) {
    // Too much missing data. The guest will be informed that it didn't work
    // and will be invited to fill dataconsoelec form instead.
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message:
        'Not enough available consumption data from Enedis DataConnect, please use dataconsoelec service instead.',
    })
  }
}

export const groupHourlyConsumptionsByDay = (
  hourlyConsumption: { date: Date; hourlyConsumption: number }[],
) => {
  return Object.values(
    Object.groupBy(hourlyConsumption, ({ date }) => format(date, 'yyyy-MM-dd')),
  ).map((hourlyConsumptionsOfOneDay) => {
    return {
      date: set(hourlyConsumptionsOfOneDay![0].date, {
        hours: 12,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
      }),
      consumption: hourlyConsumptionsOfOneDay
        ?.sort((a, b) => a.date.getHours() - b.date.getHours())
        .map(
          (hourlyConsumptionWithDate) =>
            hourlyConsumptionWithDate.hourlyConsumption,
        ) as Tuple<number, 24>,
    }
  })
}
const getHourlyConsumptionFrom30MinutesInterval = ({
  startOfFetchingPeriod,
  endOfFetchingPeriod,
  rawConsumption,
  guestFakeHourlyConsumption,
  missingDataConfig,
}: {
  /** The start of the period that was fetched in the request */
  startOfFetchingPeriod: Date
  /** The end of the period that was fetched in the request (MAX_DAYS_IN_ONE_REQUEST after the start normally)*/
  endOfFetchingPeriod: Date
  /** The ram consumption data fetched from Enedis */
  rawConsumption: {
    date: string
    value: string
    interval_length: string
  }[]
  /** The existing guest fake consumption data, used to fill holes in the real consumption data */
  guestFakeHourlyConsumption: {
    date: string
    consumption: Tuple<number, 24>
  }[]
  missingDataConfig: {
    base_missing_data_weight: number
    consecutive_missing_data_step: number
  }
}): {
  hourlyConsumptions: { date: Date; hourlyConsumption: number }[]
  missingDataWeight: number
  missingHoursCount: number
} => {
  let missingDataWeight = 0
  let consecutiveMissingDataCount = 0
  let missingHoursCount = 0

  const halfHourlyConsumption = eachMinuteOfInterval(
    {
      start: set(new Date(startOfFetchingPeriod), {
        hours: 0,
        minutes: 30,
        seconds: 0,
        milliseconds: 0,
      }),
      end: set(new Date(endOfFetchingPeriod), {
        hours: 0,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
      }),
    },
    { step: 30 },
  ).map((expectedDate, halfHourIndex) => {
    // We look for the consumption data in Enedis Response for this half hour
    const rawHalfHourConsumption = rawConsumption.find(
      ({ date: rawDate }) =>
        isSameDay(rawDate, expectedDate) &&
        getMinutes(expectedDate) === getMinutes(rawDate) &&
        getHours(expectedDate) === getHours(rawDate),
    )
    // Il we found it, we return it
    if (rawHalfHourConsumption) {
      // We reset the consecutive missing data count
      consecutiveMissingDataCount = 0
      return {
        date: expectedDate,
        halfHourlyConsumption: Number.parseInt(rawHalfHourConsumption.value),
      }
    }
    // Else, we have a hole, we use the guest fake consumption data to fill it.
    missingDataWeight +=
      (missingDataConfig.base_missing_data_weight +
        missingDataConfig.consecutive_missing_data_step *
          consecutiveMissingDataCount) /
      2
    missingHoursCount += 0.5
    // We reset the consecutive missing data count at the beginning of each day
    if (getMinutes(expectedDate) === 0 && getHours(expectedDate) === 0) {
      consecutiveMissingDataCount = 0
    }
    consecutiveMissingDataCount++
    return {
      date: expectedDate,
      halfHourlyConsumption: guestFakeHourlyConsumption.find(({ date }) =>
        isSameDay(date, expectedDate),
      )!.consumption[Math.floor((halfHourIndex % 24) / 2)],
    }
  })

  // We must transform it into an array of hourly consumption data.
  return {
    missingDataWeight,
    hourlyConsumptions: halfHourlyConsumption.reduce(
      (acc, halfHourlyConsumptionWithDate, index) => {
        if (index % 2 === 0) {
          // This is a first half of an hour consumption, we add it to the array
          return [
            ...acc,
            {
              date: halfHourlyConsumptionWithDate.date,
              hourlyConsumption:
                halfHourlyConsumptionWithDate.halfHourlyConsumption,
            },
          ]
        } else {
          // This is a second half of an hour consumption, we merge it with the first half (calculating the arithmetic mean)
          const lastElement = acc[acc.length - 1]
          return [
            ...acc.slice(0, -1), // removes the last element of the acc
            {
              date: lastElement.date,
              hourlyConsumption:
                (lastElement.hourlyConsumption +
                  halfHourlyConsumptionWithDate.halfHourlyConsumption) /
                2,
            },
          ]
        }
      },
      [] as { date: Date; hourlyConsumption: number }[],
    ),
    missingHoursCount,
  }
}
const getHourlyConsumptionFrom15MinutesInterval = ({
  startOfFetchingPeriod,
  endOfFetchingPeriod,
  rawConsumption,
  guestFakeHourlyConsumption,
  missingDataConfig,
}: {
  /** The start of the period that was fetched in the request */
  startOfFetchingPeriod: Date
  /** The end of the period that was fetched in the request (MAX_DAYS_IN_ONE_REQUEST after the start normally)*/
  endOfFetchingPeriod: Date
  /** The ram consumption data fetched from Enedis */
  rawConsumption: {
    date: string
    value: string
    interval_length: string
  }[]
  /** The existing guest fake consumption data, used to fill holes in the real consumption data */
  guestFakeHourlyConsumption: {
    date: string
    consumption: Tuple<number, 24>
  }[]
  missingDataConfig: {
    base_missing_data_weight: number
    consecutive_missing_data_step: number
  }
}): {
  hourlyConsumptions: { date: Date; hourlyConsumption: number }[]
  missingDataWeight: number
  missingHoursCount: number
} => {
  let missingDataWeight = 0
  let consecutiveMissingDataCount = 0
  let missingHoursCount = 0
  const quarterHourlyConsumptions = eachMinuteOfInterval(
    {
      start: set(new Date(startOfFetchingPeriod), {
        hours: 0,
        minutes: 15,
        seconds: 0,
        milliseconds: 0,
      }),
      end: set(new Date(endOfFetchingPeriod), {
        hours: 0,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
      }),
    },
    { step: 15 },
  ).map((expectedDate, quarterHourIndex) => {
    // We look for the consumption data in Enedis Response for this quarter of an hour
    const rawQuarterHourConsumption = rawConsumption.find(
      ({ date: rawDate }) =>
        isSameDay(rawDate, expectedDate) &&
        getMinutes(expectedDate) === getMinutes(rawDate) &&
        getHours(expectedDate) === getHours(rawDate),
    )
    // Il we found it, we return it
    if (rawQuarterHourConsumption) {
      // We reset the consecutive missing data count
      consecutiveMissingDataCount = 0
      return {
        date: expectedDate,
        quarterHourlyConsumption: Number.parseInt(
          rawQuarterHourConsumption.value,
        ),
      }
    }
    // else, we have a hole, we use the guest fake consumption data to fill it.
    missingDataWeight +=
      (missingDataConfig.base_missing_data_weight +
        missingDataConfig.consecutive_missing_data_step *
          consecutiveMissingDataCount) /
      4
    missingHoursCount += 0.25
    // We reset the consecutive missing data count at the beginning of each day
    if (getMinutes(expectedDate) === 0 && getHours(expectedDate) === 0) {
      consecutiveMissingDataCount = 0
    }
    consecutiveMissingDataCount++
    return {
      date: expectedDate,
      quarterHourlyConsumption: guestFakeHourlyConsumption.find(({ date }) =>
        isSameDay(date, expectedDate),
      )!.consumption[Math.floor((quarterHourIndex % 24) / 4)],
    }
  })

  return {
    missingDataWeight,
    hourlyConsumptions: quarterHourlyConsumptions.reduce(
      (acc, quarterHourlyConsumptionWithDate, index) => {
        if (index % 4 === 0) {
          // This is a first quarter of an hour consumption, we add it to the array
          return [
            ...acc,
            {
              date: quarterHourlyConsumptionWithDate.date,
              hourlyConsumption:
                quarterHourlyConsumptionWithDate.quarterHourlyConsumption,
            },
          ]
        } else {
          // This is an other quarter of an hour consumption, we merge it with the quarters of the same hour (calculating the arithmetic mean).
          const quartersCountInLastElement = index % 4
          const lastElement = acc[acc.length - 1]
          return [
            ...acc.slice(0, -1), // removes the last element of the acc to replace it with the new mean.
            {
              date: lastElement.date,
              hourlyConsumption:
                (lastElement.hourlyConsumption * quartersCountInLastElement +
                  quarterHourlyConsumptionWithDate.quarterHourlyConsumption) /
                (quartersCountInLastElement + 1),
            },
          ]
        }
      },
      [] as { date: Date; hourlyConsumption: number }[],
    ),
    missingHoursCount,
  }
}

const getHourlyConsumptionFrom60MinutesInterval = ({
  startOfFetchingPeriod,
  endOfFetchingPeriod,
  rawConsumption,
  guestFakeHourlyConsumption,
  missingDataConfig,
}: {
  /** The start of the period that was fetched in the request */
  startOfFetchingPeriod: Date
  /** The end of the period that was fetched in the request (MAX_DAYS_IN_ONE_REQUEST after the start normally)*/
  endOfFetchingPeriod: Date
  /** The ram consumption data fetched from Enedis */
  rawConsumption: {
    date: string
    value: string
    interval_length: string
  }[]
  /** The existing guest fake consumption data, used to fill holes in the real consumption data */
  guestFakeHourlyConsumption: {
    date: string
    consumption: Tuple<number, 24>
  }[]
  missingDataConfig: {
    base_missing_data_weight: number
    consecutive_missing_data_step: number
  }
}): {
  hourlyConsumptions: { date: Date; hourlyConsumption: number }[]
  missingDataWeight: number
  missingHoursCount: number
} => {
  let missingDataWeight = 0
  let consecutiveMissingDataCount = 0
  let missingHoursCount = 0

  const hourlyConsumptions = eachMinuteOfInterval(
    {
      start: set(new Date(startOfFetchingPeriod), {
        hours: 1,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
      }),
      end: set(new Date(endOfFetchingPeriod), {
        hours: 0,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
      }),
    },
    { step: 60 },
  ).map((expectedDate, hourIndex) => {
    // We look for the consumption data in Enedis Response for this quarter of an hour
    const rawHourConsumption = rawConsumption.find(
      ({ date: rawDate }) =>
        isSameDay(rawDate, expectedDate) &&
        getMinutes(expectedDate) === getMinutes(rawDate) &&
        getHours(expectedDate) === getHours(rawDate),
    )
    // Il we found it, we return it
    if (rawHourConsumption) {
      // We reset the consecutive missing data count
      consecutiveMissingDataCount = 0
      return {
        date: expectedDate,
        hourlyConsumption: Number.parseInt(rawHourConsumption.value),
      }
    }
    // else, we have a hole, we use the guest fake consumption data to fill it.
    missingDataWeight +=
      missingDataConfig.base_missing_data_weight +
      missingDataConfig.consecutive_missing_data_step *
        consecutiveMissingDataCount
    missingHoursCount += 1
    // We reset the consecutive missing data count at the beginning of each day
    if (getMinutes(expectedDate) === 0 && getHours(expectedDate) === 0) {
      consecutiveMissingDataCount = 0
    }
    consecutiveMissingDataCount++
    return {
      date: expectedDate,
      hourlyConsumption: guestFakeHourlyConsumption.find(({ date }) =>
        isSameDay(date, expectedDate),
      )!.consumption[Math.floor(hourIndex % 24)],
    }
  })

  return { hourlyConsumptions, missingDataWeight, missingHoursCount }
}
