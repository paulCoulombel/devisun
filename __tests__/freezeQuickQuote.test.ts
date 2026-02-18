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

type FreezeQuickQuoteTestCase = {
  description: string
  input: { quickQuoteId: string }
  isOutputValid: (frozenQuickQuoteId: string) => Promise<void>
  before: () => Promise<void>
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

const freezeQuickQuoteTestCases: FreezeQuickQuoteTestCase[] = [
  {
    description:
      'should freeze a quick quote without guest, 1 surface, automatic material choices',
    input: { quickQuoteId: 'quick-quote-1' },
    isOutputValid: async (frozenQuickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: frozenQuickQuoteId },
        select: {
          frozenSurfaces: {
            select: {
              slope: true,
              dimensionX: true,
              dimensionY: true,
            },
          },
          batteryCapacityInkWh: true,
          batteryLevel: true,
          batteryPrice: true,
          cableDistance: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          creatorName: true,
          customer: true,
          inverterWantedCoefficientsQuality: true,
          inverterWantedCoefficientsSavingMoney: true,
          isVirtualBattery: true,
          isAutomaticChoiceForInverters: true,
          isAutomaticChoiceForPanels: true,
          isConsentGiven: true,
          manuallyEnteredUsagePointId: true,
          panelWantedCoefficientsPower: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsSavingMoney: true,
          quickQuoteName: true,
          structureLabel: true,
        },
      })
      const expected = {
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        batteryLevel: [],
        cableDistance: 50,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        creatorName: 'Simon Vital',
        customer: null,
        inverterWantedCoefficientsQuality: 0.5,
        inverterWantedCoefficientsSavingMoney: 0.2,
        isVirtualBattery: false,
        isAutomaticChoiceForInverters: true,
        isAutomaticChoiceForPanels: true,
        isConsentGiven: false,
        manuallyEnteredUsagePointId: '',
        panelWantedCoefficientsPower: 0.3,
        panelWantedCoefficientsQuality: 0.6,
        panelWantedCoefficientsSavingMoney: 0.1,
        quickQuoteName: 'Quick Quote 1',
        structureLabel: 'ESDEC Plot',
        frozenSurfaces: [
          {
            slope: 30,
            dimensionX: 13,
            dimensionY: 12,
          },
        ],
      }
      expect(frozenQuickQuote).toEqual(expected)
    },
    before: async () => {
      await prisma.quickQuote.create({
        data: {
          id: 'quick-quote-1',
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
      'should freeze a quick quote without guest, 1 surface and 1 obstacle, automatic material choices',
    input: { quickQuoteId: 'quick-quote-2' },
    isOutputValid: async (frozenQuickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: frozenQuickQuoteId },
        select: {
          frozenSurfaces: {
            select: {
              slope: true,
              dimensionX: true,
              dimensionY: true,
              frozenObstacles: {
                select: {
                  offSetX: true,
                  offSetY: true,
                  width: true,
                  height: true,
                },
              },
            },
          },
        },
      })

      const expected = {
        frozenSurfaces: [
          {
            slope: 30,
            dimensionX: 13,
            dimensionY: 12,
            frozenObstacles: [
              {
                offSetX: 2,
                offSetY: 2,
                width: 2,
                height: 2,
              },
            ],
          },
        ],
      }
      expect(frozenQuickQuote).toEqual(expected)
    },
    before: async () => {
      const quickQuote = await prisma.quickQuote.create({
        data: {
          id: 'quick-quote-2',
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
    description:
      'should freeze a quick quote without guest and 2 surfaces, automatic material choices',
    input: { quickQuoteId: 'quick-quote-3' },
    isOutputValid: async (frozenQuickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: frozenQuickQuoteId },
        select: {
          frozenSurfaces: {
            select: {
              slope: true,
              dimensionX: true,
              dimensionY: true,
            },
          },
        },
      })

      const expected = {
        frozenSurfaces: [
          { slope: 30, dimensionX: 13, dimensionY: 12 },
          { slope: 45, dimensionX: 10, dimensionY: 8 },
        ],
      }
      expect(frozenQuickQuote).toEqual(expected)
    },
    before: async () => {
      await prisma.quickQuote.create({
        data: {
          id: 'quick-quote-3',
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
      'should freeze a quick quote without guest and 2 surfaces and 2 obstacles, automatic material choices',
    input: { quickQuoteId: 'quick-quote-4' },
    isOutputValid: async (frozenQuickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: frozenQuickQuoteId },
        select: {
          frozenSurfaces: {
            select: {
              slope: true,
              dimensionX: true,
              dimensionY: true,
              frozenObstacles: {
                select: {
                  offSetX: true,
                  offSetY: true,
                  width: true,
                  height: true,
                },
              },
            },
          },
        },
      })
      const expected = {
        frozenSurfaces: [
          {
            slope: 30,
            dimensionX: 13,
            dimensionY: 12,
            frozenObstacles: [
              { offSetX: 2, offSetY: 2, width: 2, height: 2 },
              { offSetX: 1, offSetY: 1, width: 3, height: 3 },
            ],
          },
          { slope: 45, dimensionX: 10, dimensionY: 8, frozenObstacles: [] },
        ],
      }
      expect(frozenQuickQuote).toEqual(expected)
    },
    before: async () => {
      const quickQuote = await prisma.quickQuote.create({
        data: {
          id: 'quick-quote-4',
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
      'should freeze a quick quote without a guest, manual material choices',
    input: { quickQuoteId: 'quick-quote-5' },
    isOutputValid: async (frozenQuickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: frozenQuickQuoteId },
        select: {
          isAutomaticChoiceForPanels: true,
          isAutomaticChoiceForInverters: true,
          chosenPanelLabel: true,
          chosenPanelModel: true,
          frozenSurfaces: {
            select: {
              panelNumberOnSurface: true,
              layout: true,
            },
          },
          inverterLabel: true,
          inverterModels: true,
          isMicroInverter: true,
          numberOfInverterModels: true,
        },
      })

      const expected = {
        chosenPanelLabel: 'Meyer Burger',
        chosenPanelModel: 'Black',
        frozenSurfaces: [
          {
            panelNumberOnSurface: 30,
            layout: 'PORTRAIT',
          },
        ],
        inverterLabel: 'ENPHASE',
        inverterModels: ['IQ7+'],
        isMicroInverter: true,
        numberOfInverterModels: [1],
        isAutomaticChoiceForPanels: false,
        isAutomaticChoiceForInverters: false,
      }

      expect(frozenQuickQuote).toEqual(expected)
    },
    before: async () => {
      await prisma.quickQuote.create({
        data: {
          id: 'quick-quote-5',
          organization: { connect: { id: ORGANIZATION_ID } },
          creator: { connect: { id: USER_ID } },
          structure: { connect: { id: STRUCTURE_ID_ESDEC } },
          chosenPanel: {
            connect: {
              id: PANEL_ID_MEYER,
            },
          },
          surfaces: {
            create: [
              { orientation: 0, slope: 30, dimensionX: 13, dimensionY: 12 },
            ],
          },
          priceLimit: 20000,
          isConsentGiven: false,
          cableDistance: 50,
          drivingDistanceKilometers: 32,
          drivingTimeMinutes: 30,
          installationLatitude: 48.8566,
          installationLongitude: 2.3522,
          isAutomaticChoiceForPanels: false,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          chosenPanelCountPerSurface: [30],
          chosenPanelOrientationPerSurface: ['PORTRAIT'],
          isAutomaticChoiceForInverters: false,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          installationPowerForPvgisProduction: 15,
          hourlyProduction: hourlyProductionCompress,
          powerLimit: 500,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 7',
          manuallyEnteredUsagePointId: '515151515',
          chosenInvertersInDatabase: {
            create: {
              count: 1,
              inverterId: INVERTER_ID_ENPHASE,
            },
          },
        },
      })
    },
  },
  {
    description:
      'should freeze a quick quote with a guest, automatic material choices',
    input: { quickQuoteId: 'quick-quote-6' },
    isOutputValid: async (frozenQuickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: frozenQuickQuoteId },
        select: {
          customer: true,
          manuallyEnteredUsagePointId: true,
        },
      })
      expect(frozenQuickQuote).not.toBeNull()
      if (!frozenQuickQuote) return // to satisfy TypeScript
      expect(frozenQuickQuote.customer).not.toBeNull()
      expect(frozenQuickQuote.manuallyEnteredUsagePointId).toEqual(
        USAGE_POINT_ID_GUEST,
      )
    },
    before: async () => {
      await prisma.quickQuote.create({
        data: {
          id: 'quick-quote-6',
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

describe('Freeze quick quotes', () => {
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

  freezeQuickQuoteTestCases.forEach(
    ({ description, isOutputValid, input, before }) => {
      it(description, async () => {
        await before()
        const frozenQuickQuoteId = await freezeQuickQuoteHandler({
          input,
          ctx,
        })
        await isOutputValid(frozenQuickQuoteId)
      })
    },
  )
})
