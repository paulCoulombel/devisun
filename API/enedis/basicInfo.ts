import { IndividualElectricityPriceInDB } from '@/objects/type'
import {
  EnedisAddressResponse,
  EnedisContactResponse,
  EnedisContractResponse,
  EnedisDailyConsumptionResponse,
  EnedisIdentityResponse,
} from '@/server/routers/enedis/enedis.schema'
import { Prisma } from '@prisma/client'
import { TRPCError } from '@trpc/server'
import { format, startOfMonth, subYears } from 'date-fns'
import { exitOrLockEnedis, unlockEnedis } from '../enedis/redisLock'
import { fetchWithRetry } from '../fetchWithRetry'
import { EnedisAuthorizationToken } from './authorizationToken'

/** cspell:words firstname lastname servc BTINF offpeak cust */

/**
 * This function fetches the basic info of a guest from Enedis API.
 * The basic info contains : name, address, contact and contract details.
 */
export const fetchGuestBasicInfo = async (
  usagePointId: string,
): Promise<
  Omit<
    Prisma.GuestCreateInput,
    | 'email'
    | 'consumptionCounterWithWeight'
    | 'daysWithNoConsumptionCount'
    | 'hourlyConsumption'
  > & { dailyConsumption: { date: Date; value: number }[] }
> => {
  await exitOrLockEnedis()
  const authorizationToken = await EnedisAuthorizationToken.getOrCreate().catch(
    (error) => {
      console.error('Error while fetching Enedis access token', error)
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

  const [
    identityResponse,
    contactResponse,
    addressResponse,
    contractResponse,
    dailyConsumptionResponse,
  ] = await Promise.all([
    fetchWithRetry<EnedisIdentityResponse>(
      `${process.env.ENEDIS_BASE_URL}/customers_i/v5/identity?${new URLSearchParams(
        {
          usage_point_id: usagePointId,
        },
      )}`,
      {
        headers: REQUEST_HEADERS,
      },
    ),
    fetchWithRetry<EnedisContactResponse>(
      `${process.env.ENEDIS_BASE_URL}/customers_cd/v5/contact_data?${new URLSearchParams(
        {
          usage_point_id: usagePointId,
        },
      )}`,
      {
        headers: REQUEST_HEADERS,
      },
    ),
    fetchWithRetry<EnedisAddressResponse>(
      `${process.env.ENEDIS_BASE_URL}/customers_upa/v5/usage_points/addresses?${new URLSearchParams(
        {
          usage_point_id: usagePointId,
        },
      )}`,
      {
        headers: REQUEST_HEADERS,
      },
    ),
    fetchWithRetry<EnedisContractResponse>(
      `${process.env.ENEDIS_BASE_URL}/customers_upc/v5/usage_points/contracts?${new URLSearchParams(
        {
          usage_point_id: usagePointId,
        },
      )}`,
      {
        headers: REQUEST_HEADERS,
      },
    ),
    fetchWithRetry<EnedisDailyConsumptionResponse>(
      `${process.env.ENEDIS_BASE_URL}/metering_data_dc/v5/daily_consumption?${new URLSearchParams(
        {
          usage_point_id: usagePointId,
          start: format(subYears(startOfMonth(new Date()), 1), 'yyyy-MM-dd'),
          end: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        },
      )}`,
      {
        headers: REQUEST_HEADERS,
      },
    ),
  ]).catch((error) => {
    // This means that one of the requests failed after all retries

    console.error(
      "One of the basic info requests didn't work after all retries, here is the error :",
      error.message,
    )
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Error while interacting with Enedis API',
    })
  })
  await unlockEnedis()
  const isProductionUsagePoint =
    contractResponse.data.customer.usage_points[0].contracts.segment[0] === 'P'

  const isInService =
    contractResponse.data.customer.usage_points[0].contracts.contract_status ===
    'SERVC'

  const isLinkyInf36 =
    contractResponse.data.customer.usage_points[0].contracts.distribution_tariff.startsWith(
      'BTINF',
    )
  if (isProductionUsagePoint || !isInService || !isLinkyInf36) {
    console.error(
      `isProductionUsagePoint : ${isProductionUsagePoint}, ` +
        `contractStatus : ${contractResponse.data.customer.usage_points[0].contracts.contract_status}, ` +
        `isLinkyInf36 : ${isLinkyInf36}. ` +
        'We only support residential Linky usage points that are in service.',
    )
    throw new TRPCError({
      code: 'NOT_IMPLEMENTED',
      message:
        'We only support residential Linky usage points that are in service.',
    })
  }

  const address = addressResponse.data.customer.usage_points.find(
    ({ usage_point }) => usage_point.usage_point_id === usagePointId,
  )?.usage_point.usage_point_addresses
  if (!address) {
    console.error(
      `Error while searching the address in the response : No address found matching usagePointId : ${usagePointId}`,
    )
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Error while fetching the guest information from Enedis',
    })
  }

  const contractType =
    contractResponse.data.customer.usage_points[0].contracts.distribution_tariff.endsWith(
      'DT',
    )
      ? 'OffPeaks'
      : contractResponse.data.customer.usage_points[0].contracts.distribution_tariff.endsWith(
            '4',
          )
        ? 'OffPeaks2Seasons'
        : 'NoDifferentiation'

  let offPeakSlots: { start: number; end: number }[] | undefined = undefined
  if (contractType === 'OffPeaks' || contractType === 'OffPeaks2Seasons') {
    offPeakSlots = Array.from(
      contractResponse.data.customer.usage_points[0].contracts.offpeak_hours.matchAll(
        /(\d{1,2})H(\d{2})-(\d{1,2})H(\d{2})/g,
      ),
    ).flatMap((match) => {
      const startHour = parseInt(match[1], 10)
      const startMinute = parseInt(match[2], 10)
      const endHour = parseInt(match[3], 10)
      const endMinute = parseInt(match[4], 10)

      const start = startHour * 60 + startMinute
      const end = endHour * 60 + endMinute

      if (end <= start) {
        // If the end time is smaller than the start time, it means that the period crosses midnight
        return [
          { start, end: 23 * 60 + 59 }, // From the start time to 23h59
          { start: 1, end }, // From 00h01 to the end time
        ]
      }

      return [{ start, end }]
    })

    if (offPeakSlots.length === 0) {
      console.error(
        `Error while parsing offpeak_hours : ${contractResponse.data.customer.usage_points[0].contracts.offpeak_hours}`,
      )
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Error while fetching the guest information from Enedis',
      })
    }
  }

  return {
    usagePointId,
    firstName: identityResponse.data.identity.natural_person.firstname,
    lastName: identityResponse.data.identity.natural_person.lastname,
    phone: contactResponse.data.contact_data.phone,
    streetAddress: address.street,
    city: address.city,
    postalCode: address.postal_code,
    latitude: address.geo_points
      ? Number.parseFloat(address.geo_points.latitude)
      : undefined,
    longitude: address.geo_points
      ? Number.parseFloat(address.geo_points.longitude)
      : undefined,
    country: address.country,
    individualElectricityPrice: {
      contractType,
      offPeakSlots:
        contractType === 'OffPeaks' || contractType === 'OffPeaks2Seasons'
          ? offPeakSlots
          : undefined,
    } as IndividualElectricityPriceInDB,
    dailyConsumption:
      dailyConsumptionResponse.data.meter_reading.interval_reading.map(
        ({ date, value }) => ({ date: new Date(date), value: parseInt(value) }),
      ),
  }
}
