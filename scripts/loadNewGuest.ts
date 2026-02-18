// Load a new guest into the system with dataConsoElec csv file
// cspell: disable
import { groupHourlyConsumptionsByDay } from '@/API/enedis/updateGuestConsumption'
import { PrismaClient } from '@prisma/client'
import { parse } from 'csv-parse'
import { addDays, eachHourOfInterval, setMinutes, subYears } from 'date-fns'
import fs from 'fs'
import { gzipSync } from 'zlib'
import { IndividualElectricityPriceInDB } from '../objects/type'
import { Tuple } from '../type-helpers'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error', 'warn'],
  })

interface ItcRow {
  usagePointId: string
  HCSlot: string
  distributionTariff: string
  address: string
  postalCode: string
  city: string
  phone: string
}

async function readItcCsv(filePath: string): Promise<ItcRow[]> {
  return new Promise((resolve, reject) => {
    const results: ItcRow[] = []

    fs.createReadStream(filePath)
      .pipe(parse({ columns: true, trim: true, delimiter: ';' }))
      .on('data', (row: any) => {
        results.push({
          usagePointId: row['PRM'],
          HCSlot: row['Relais plage heure creuse'],
          distributionTariff: row['Formule tarifaire acheminement'],
          address: row['Numero et nom de la voie'],
          postalCode: row['Code Postal'],
          city: row['Commune'],
          phone: row['Telephone acces compteur'],
        })
      })
      .on('end', () => {
        resolve(results)
      })
      .on('error', (error) => {
        reject(error)
      })
  })
}

interface CdcRow {
  usagePointId: string
  units: string
  date: Date
  value: string
  intervalType: 'PT15M' | 'PT30M' | 'PT60M'
}

async function readCdcCsv(filePath: string): Promise<CdcRow[]> {
  return new Promise((resolve, reject) => {
    const results: CdcRow[] = []
    fs.createReadStream(filePath)
      .pipe(parse({ columns: true, trim: true, delimiter: ';' }))
      .on('data', (row: any) => {
        if (
          subYears(new Date(row['Date de fin']), 1) < new Date(row['Horodate'])
        ) {
          results.push({
            usagePointId: row['Identifiant PRM'],
            units: row['Unité'],
            date: new Date(row['Horodate']),
            value: row['Valeur'],
            intervalType: row['Pas'],
          })
        }
      })
      .on('end', () => {
        resolve(results)
      })
      .on('error', (error) => {
        reject(error)
      })
  })
}

async function createConsumptionData(filePath: string): Promise<
  {
    usagePointId: string
    consumption: { date: Date; consumption: Tuple<number, 24> }[]
    totalMissingHoursCount: number
  }[]
> {
  const csvData = await readCdcCsv(filePath)
  // Pour récupérer tous les usagePointId différents :
  const usagePointIdInCsv = Array.from(
    new Set(csvData.map((row) => row.usagePointId)),
  )
  const consumptionOfAllUsagePointId = usagePointIdInCsv.map((id) => {
    let totalMissingHoursCount = 0
    const localCsvData = csvData.filter((row) => row.usagePointId === id)
    const endDate = setMinutes(
      new Date(localCsvData[localCsvData.length - 1].date),
      0,
    )
    const dateSet = new Set(
      localCsvData.map((row) => setMinutes(row.date, 0).toISOString()),
    )
    const consumptionEachHour = eachHourOfInterval({
      start: subYears(endDate, 1),
      end: endDate,
    })
      .map((date) => {
        const rowIndex = localCsvData.findIndex(
          (c) => c.date.getTime() === date.getTime(),
        )

        if (rowIndex !== -1) {
          // We have data for this hour
          switch (localCsvData[rowIndex].intervalType) {
            case 'PT15M':
              if (rowIndex + 3 >= localCsvData.length) {
                break
              }
              return {
                date: setMinutes(date, 0),
                consumption:
                  (parseInt(localCsvData[rowIndex].value) +
                    parseInt(localCsvData[rowIndex + 1].value) +
                    parseInt(localCsvData[rowIndex + 2].value) +
                    parseInt(localCsvData[rowIndex + 3].value)) /
                  4,
              }
            case 'PT30M':
              if (rowIndex + 1 >= localCsvData.length) {
                break
              }
              return {
                date: setMinutes(date, 0),
                consumption:
                  (parseInt(localCsvData[rowIndex].value) +
                    parseInt(localCsvData[rowIndex + 1].value)) /
                  2,
              }
            case 'PT60M':
              return {
                date: setMinutes(date, 0),
                consumption: parseInt(localCsvData[rowIndex].value),
              }
            default:
              console.error(
                'Unknown interval type:',
                localCsvData[rowIndex].intervalType,
              )
              throw new Error('Unknown interval type')
          }
          return
        }
        // Date is missing, look forward for the next available day
        totalMissingHoursCount++
        let addDayCount = 1
        while (true) {
          const nextDate = addDays(date, addDayCount)
          const nextDateStr = nextDate.toISOString()
          if (dateSet.has(nextDateStr)) {
            return {
              date,
              consumption: parseInt(
                localCsvData.find(
                  (c) => setMinutes(c.date, 0).toISOString() === nextDateStr,
                )!.value,
              ),
            }
          } else {
            if (addDayCount > 365) {
              console.error(
                `Could not find data to fill missing hour for usagePointId ${id} after 365 days`,
              )
              throw new Error('Could not fill missing hour')
            }
            addDayCount++
          }
        }
      })
      .filter((c) => !!c) // Remove undefined entries

    const consumptionEachDay = groupHourlyConsumptionsByDay(
      consumptionEachHour.map((c) => ({
        date: c!.date,
        hourlyConsumption: c!.consumption,
      })),
    )
    return {
      usagePointId: id,
      consumption: consumptionEachDay,
      totalMissingHoursCount,
    }
  })
  return consumptionOfAllUsagePointId
}

async function createGuest(itcFilePath: string, cdcFilePath: string) {
  const itcData = await readItcCsv(itcFilePath)
  const consumptionOfAllUsagePointId = await createConsumptionData(cdcFilePath)
  const inactiveConsents = await prisma.dataConsoElecConsent.findMany({
    where: { isActive: false },
    select: {
      usagePointId: true,
      firstName: true,
      lastName: true,
      guestInvitation: true,
      state: true,
      city: true,
      postalCode: true,
      streetAddress: true,
      phone: true,
      companyName: true,
      siret: true,
      email: true,
      guestInvitationId: true,
      organizationId: true,
    },
  })
  for (const itc of itcData) {
    const consumptionData = consumptionOfAllUsagePointId.find(
      (c) => c.usagePointId === itc.usagePointId,
    )
    if (!consumptionData) {
      throw new Error(
        `No consumption data found for usagePointId ${itc.usagePointId}`,
      )
    }
    const matchingConsent = inactiveConsents.find((consent) =>
      consent.usagePointId.includes(itc.usagePointId),
    )
    if (!matchingConsent) {
      throw new Error(
        `No matching inactive consent found for usagePointId ${itc.usagePointId}`,
      )
    }

    const guestHourlyConsumptionJson = JSON.stringify(
      consumptionData.consumption,
    )
    const guestHourlyConsumptionBuffer = gzipSync(guestHourlyConsumptionJson)
    const compressedGuestHourlyConsumption = new Uint8Array(
      guestHourlyConsumptionBuffer,
    )
    const contractType = itc.distributionTariff.endsWith('DT')
      ? 'OffPeaks'
      : itc.distributionTariff.endsWith('4')
        ? 'OffPeaks2Seasons'
        : 'NoDifferentiation'

    let offPeakSlots: { start: number; end: number }[] | undefined = undefined
    if (contractType === 'OffPeaks' || contractType === 'OffPeaks2Seasons') {
      offPeakSlots = Array.from(
        itc.HCSlot.matchAll(/(\d{1,2})H(\d{2})-(\d{1,2})H(\d{2})/g),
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
        console.error(`Error while parsing offpeak_hours : ${itc.HCSlot}`)
        throw new Error(
          'Error while fetching the guest information from Enedis',
        )
      }
    }
    const newGuest = await prisma.guest.create({
      data: {
        usagePointId: itc.usagePointId,
        firstName: matchingConsent.firstName,
        lastName: matchingConsent.lastName,
        email: matchingConsent.guestInvitation.email,
        streetAddress: itc.address,
        postalCode: itc.postalCode,
        city: itc.city,
        phone: itc.phone,
        hourlyConsumption: compressedGuestHourlyConsumption,
        country: 'France',
        consumptionCounterWithWeight: -1,
        daysWithNoConsumptionCount: consumptionData.totalMissingHoursCount / 24,
        individualElectricityPrice: {
          contractType,
          offPeakSlots:
            contractType === 'OffPeaks' || contractType === 'OffPeaks2Seasons'
              ? offPeakSlots
              : undefined,
        } as IndividualElectricityPriceInDB,
      },
      select: {
        usagePointId: true,
      },
    })
    await prisma.dataConsoElecConsent.update({
      where: { state: matchingConsent.state },
      data: {
        isActive: true,
        guest: { connect: { usagePointId: newGuest.usagePointId } },
      },
    })
    // link existing quick quotes of this customer to the new guest
    const customerQuickQuotes = await prisma.quickQuote.findMany({
      where: {
        manuallyEnteredUsagePointId: newGuest.usagePointId,
        organizationId: matchingConsent.organizationId,
      },
      select: {
        id: true,
      },
    })
    for (const { id } of customerQuickQuotes) {
      await prisma.quickQuote.update({
        where: { id },
        data: {
          customer: {
            connect: {
              usagePointId: newGuest.usagePointId,
            },
          },
          isConsentGiven: true,
        },
      })
    }
  }
}

;(async () => {
  await createGuest('itc.csv', 'cdc.csv')
})()
