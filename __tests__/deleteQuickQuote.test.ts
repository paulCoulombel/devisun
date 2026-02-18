import { prisma } from '@/lib/prisma'
import {
  deleteSeedTest,
  INVERTER_ID_ENPHASE,
  ORGANIZATION_ID,
  PANEL_ID_MEYER,
  seedTest,
  STRUCTURE_ID_ESDEC,
  USAGE_POINT_ID_GUEST,
  USER_ID,
} from '@/prisma/seed.test'
import { freezeQuickQuoteHandler } from '@/server/routers/globalDR/handlers/freeze-quick-quote.handler'
import { ProtectedProcedureContext } from '@/server/trpc'
import { eachDayOfInterval } from 'date-fns'
import { gzipSync } from 'zlib'

type DeleteQuickQuoteTestCase = {
  description: string
  input: { quickQuoteId: string }
  isOutputValid: (quickQuoteId: string) => Promise<void>
  before: (quickQuoteId: string) => Promise<void>
}
const hourlyProduction = eachDayOfInterval({
  start: new Date(2023, 0, 1),
  end: new Date(2023, 11, 31),
}).map((day) => ({
  production: new Array(24).fill(0).map(() => Math.floor(Math.random() * 300)),
  date: day.toISOString(),
}))
const hourlyProductionJson = JSON.stringify(hourlyProduction)
const hourlyProductionBuffer = gzipSync(hourlyProductionJson)
const hourlyProductionCompress = new Uint8Array(hourlyProductionBuffer)

const deleteQuickQuoteTestCases: DeleteQuickQuoteTestCase[] = [
  {
    description: 'should delete a quick quote without guest, 1 surface',
    input: { quickQuoteId: 'quick-quote-1' },
    isOutputValid: async (quickQuoteId) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })
      expect(quickQuote).toBeNull()
    },
    before: async (quickQuoteId) => {
      await prisma.quickQuote.create({
        data: {
          id: quickQuoteId,
          organization: {
            connect: {
              id: ORGANIZATION_ID,
            },
          },
          creator: {
            connect: {
              id: USER_ID,
            },
          },
          structure: {
            connect: {
              id: STRUCTURE_ID_ESDEC,
            },
          },
          surfaces: {
            create: [
              {
                orientation: 0,
                slope: 30,
                dimensionX: 13,
                dimensionY: 12,
              },
            ],
          },
          priceLimit: 20000,
          isConsentGiven: false,
          cableDistance: 50,
          drivingDistanceKilometers: 32,
          drivingTimeMinutes: 30,
          installationLatitude: 48.8566,
          installationLongitude: 2.3522,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          chosenPanelCountPerSurface: [],
          chosenPanelOrientationPerSurface: [],
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          installationPowerForPvgisProduction: 15,
          hourlyProduction: hourlyProductionCompress,
          powerLimit: 500,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 1',
          manuallyEnteredUsagePointId: '515151515',
        },
      })
    },
  },
  {
    description:
      'should delete a quick quote without guest, 1 surface and 1 obstacle',
    input: { quickQuoteId: 'quick-quote-2' },
    isOutputValid: async (quickQuoteId) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })
      expect(quickQuote).toBeNull()
    },
    before: async (quickQuoteId) => {
      const quickQuote = await prisma.quickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creator: { connect: { id: USER_ID } },
          structure: { connect: { id: STRUCTURE_ID_ESDEC } },
          priceLimit: 20000,
          isConsentGiven: false,
          cableDistance: 50,
          drivingDistanceKilometers: 32,
          drivingTimeMinutes: 30,
          installationLatitude: 48.8566,
          installationLongitude: 2.3522,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          chosenPanelCountPerSurface: [],
          chosenPanelOrientationPerSurface: [],
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          installationPowerForPvgisProduction: 15,
          hourlyProduction: hourlyProductionCompress,
          powerLimit: 500,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 2',
          manuallyEnteredUsagePointId: '515151515',
        },
      })

      const surface = await prisma.surface.create({
        data: {
          quickQuote: { connect: { id: quickQuote.id } },
          orientation: 0,
          slope: 30,
          dimensionX: 13,
          dimensionY: 12,
        },
      })

      await prisma.obstacle.create({
        data: {
          surface: { connect: { id: surface.id } },
          offSetX: 2,
          offSetY: 2,
          width: 2,
          height: 2,
        },
      })
    },
  },
  {
    description: 'should delete a quick quote without guest and 2 surfaces',
    input: { quickQuoteId: 'quick-quote-3' },
    isOutputValid: async (quickQuoteId) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })
      expect(quickQuote).toBeNull()
    },
    before: async (quickQuoteId) => {
      await prisma.quickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creator: { connect: { id: USER_ID } },
          structure: { connect: { id: STRUCTURE_ID_ESDEC } },
          surfaces: {
            create: [
              { orientation: 0, slope: 30, dimensionX: 13, dimensionY: 12 },
              { orientation: 90, slope: 45, dimensionX: 10, dimensionY: 8 },
            ],
          },
          priceLimit: 20000,
          isConsentGiven: false,
          cableDistance: 50,
          drivingDistanceKilometers: 32,
          drivingTimeMinutes: 30,
          installationLatitude: 48.8566,
          installationLongitude: 2.3522,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          chosenPanelCountPerSurface: [],
          chosenPanelOrientationPerSurface: [],
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          installationPowerForPvgisProduction: 15,
          hourlyProduction: hourlyProductionCompress,
          powerLimit: 500,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 3',
          manuallyEnteredUsagePointId: '515151515',
        },
      })
    },
  },
  {
    description:
      'should delete a quick quote without guest and 2 surfaces and 2 obstacles',
    input: { quickQuoteId: 'quick-quote-4' },
    isOutputValid: async (quickQuoteId) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })
      expect(quickQuote).toBeNull()
    },
    before: async (quickQuoteId) => {
      const quickQuote = await prisma.quickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creator: { connect: { id: USER_ID } },
          structure: { connect: { id: STRUCTURE_ID_ESDEC } },
          priceLimit: 20000,
          isConsentGiven: false,
          cableDistance: 50,
          drivingDistanceKilometers: 32,
          drivingTimeMinutes: 30,
          installationLatitude: 48.8566,
          installationLongitude: 2.3522,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          chosenPanelCountPerSurface: [],
          chosenPanelOrientationPerSurface: [],
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          installationPowerForPvgisProduction: 15,
          hourlyProduction: hourlyProductionCompress,
          powerLimit: 500,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 4',
          manuallyEnteredUsagePointId: '515151515',
        },
      })

      const surface1 = await prisma.surface.create({
        data: {
          quickQuote: { connect: { id: quickQuote.id } },
          orientation: 0,
          slope: 30,
          dimensionX: 13,
          dimensionY: 12,
        },
      })

      await prisma.surface.create({
        data: {
          quickQuote: { connect: { id: quickQuote.id } },
          orientation: 90,
          slope: 45,
          dimensionX: 10,
          dimensionY: 8,
        },
      })

      await prisma.obstacle.create({
        data: {
          surface: { connect: { id: surface1.id } },
          offSetX: 2,
          offSetY: 2,
          width: 2,
          height: 2,
        },
      })

      await prisma.obstacle.create({
        data: {
          surface: { connect: { id: surface1.id } },
          offSetX: 1,
          offSetY: 1,
          width: 3,
          height: 3,
        },
      })
    },
  },
  {
    description:
      'should delete a quick quote with a guest and change individual electricity price',
    input: { quickQuoteId: 'quick-quote-5' },
    isOutputValid: async (quickQuoteId) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true,
        },
      })
      expect(quickQuote).toBeNull()
    },
    before: async (quickQuoteId) => {
      await prisma.quickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creator: { connect: { id: USER_ID } },
          structure: { connect: { id: STRUCTURE_ID_ESDEC } },
          customer: { connect: { usagePointId: USAGE_POINT_ID_GUEST } },
          surfaces: {
            create: [
              { orientation: 0, slope: 30, dimensionX: 13, dimensionY: 12 },
            ],
          },
          priceLimit: 20000,
          isConsentGiven: true,
          cableDistance: 50,
          drivingDistanceKilometers: 32,
          drivingTimeMinutes: 30,
          installationLatitude: 48.8566,
          installationLongitude: 2.3522,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          chosenPanelCountPerSurface: [],
          chosenPanelOrientationPerSurface: [],
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          installationPowerForPvgisProduction: 15,
          hourlyProduction: hourlyProductionCompress,
          powerLimit: 500,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 8',
          manuallyEnteredUsagePointId: USAGE_POINT_ID_GUEST,
        },
      })
    },
  },
  // ...more test cases can be added here...
  // add a test case for battery and bank loan
]

describe('Delete quick quotes', () => {
  const ctx = {
    user: {
      id: USER_ID,
      organizationId: ORGANIZATION_ID,
    },
  } as ProtectedProcedureContext
  jest.setTimeout(10000)
  beforeAll(async () => {
    await prisma.$connect()
    await seedTest()
  })
  afterAll(async () => {
    await deleteSeedTest()
    await prisma.$disconnect()
  })

  deleteQuickQuoteTestCases.forEach(
    ({ description, isOutputValid, input, before }) => {
      it(description, async () => {
        await before(input.quickQuoteId)
        await freezeQuickQuoteHandler({
          input,
          ctx,
        })
        await isOutputValid(input.quickQuoteId)
      })
    },
  )
})
