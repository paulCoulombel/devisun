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
import { EditQuickQuoteInput } from '@/server/routers/globalDR/globalDR.schema'
import { editQuickQuoteHandler } from '@/server/routers/globalDR/handlers/edit-quick-quote.handler'
import { ProtectedProcedureContext } from '@/server/trpc'
import '@testing-library/jest-dom'
import { eachDayOfInterval } from 'date-fns'
import { gzipSync } from 'zlib'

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

type EditQuickQuoteTestCase = {
  description: string
  input: EditQuickQuoteInput
  isOutputValid: (editedQuickQuoteId: string) => Promise<void>
  before: (editedQuickQuoteId: string) => Promise<void>
}
const editQuickQuoteTestCases: EditQuickQuoteTestCase[] = [
  {
    description:
      'should edit a quick quote without bank loan, guest and battery but with manual material',
    input: {
      quickQuoteId: 'quick-quote-1',
      acCableDistance: 50,
      structureId: STRUCTURE_ID_ESDEC,
      battery: {
        capacityInkWh: 0,
        isVirtual: true,
        price: 0,
      },
      showSelfSubsistenceRentability: true,
      showExcessResellingRentability: false,
      showTotalResellingRentability: true,
      chosenInverter: {
        automaticChoice: false,
        wantedCoefficients: {
          quality: 0.2,
          savingMoney: 0.8,
        },
        invertersCombination: [
          {
            count: 2,
            inverterId: INVERTER_ID_ENPHASE,
          },
        ],
      },
      chosenPanel: {
        automaticChoice: false,
        wantedCoefficients: {
          quality: 0.1,
          savingMoney: 0.2,
          power: 0.7,
        },
        characteristicsPerSurface: [
          {
            count: 50,
            orientation: 'LANDSCAPE',
          },
        ],
        panelId: PANEL_ID_MEYER,
      },
    },
    isOutputValid: async (editedQuickQuoteId: string) => {
      const editedQuickQuote = await prisma.quickQuote.findUnique({
        where: { id: editedQuickQuoteId },
        select: {
          powerLimit: true,
          priceLimit: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          cableDistance: true,
          structureId: true,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: true,
          showTotalResellingRentability: true,
          customer: {
            select: {
              individualElectricityPrice: true,
            },
          },
          isAutomaticChoiceForInverters: true,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
          chosenInvertersInDatabase: {
            select: { inverterId: true, count: true },
          },
          chosenPanelId: true,
          chosenPanelCountPerSurface: true,
          chosenPanelOrientationPerSurface: true,
        },
      })
      const expected = {
        powerLimit: 200,
        priceLimit: null,
        cableDistance: 50,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        structureId: STRUCTURE_ID_ESDEC,
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        isVirtualBattery: true,
        showExcessResellingRentability: false,
        showSelfSubsistenceRentability: true,
        showTotalResellingRentability: true,
        customer: null,
        isAutomaticChoiceForInverters: false,
        inverterWantedCoefficientsQuality: 0.2,
        inverterWantedCoefficientsSavingMoney: 0.8,
        chosenInvertersInDatabase: [
          {
            count: 2,
            inverterId: INVERTER_ID_ENPHASE,
          },
        ],
        isAutomaticChoiceForPanels: false,
        panelWantedCoefficientsPower: 0.7,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsSavingMoney: 0.2,
        chosenPanelCountPerSurface: [50],
        chosenPanelOrientationPerSurface: ['LANDSCAPE'],
        chosenPanelId: PANEL_ID_MEYER,
      }
      expect(editedQuickQuote).toEqual(expected)
    },
    before: async (editedQuickQuoteId: string) => {
      await prisma.quickQuote.create({
        data: {
          id: editedQuickQuoteId,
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
          isVirtualBattery: true,
          quickQuoteName: 'Quick Quote 1',
          manuallyEnteredUsagePointId: '515151515',
        },
      })
    },
  },
  {
    description:
      'should edit a quick quote with guest, bank loan, battery and automatic material',
    input: {
      quickQuoteId: 'quick-quote-2',
      powerLimit: 25,
      priceLimit: 45000,
      acCableDistance: 50,
      structureId: STRUCTURE_ID_ESDEC,
      battery: {
        capacityInkWh: 40000,
        isVirtual: true,
        price: 35,
      },
      bankLoan: {
        amount: 50000,
        duration: 15,
        rate: 2.5,
      },
      showSelfSubsistenceRentability: false,
      showExcessResellingRentability: true,
      showTotalResellingRentability: false,
      individualElectricityPrice: {
        price: {
          HCB: 0.2,
          HCH: 0.24,
          HPB: 0.29,
          HPH: 0.35,
        },
        // Contract type and off-peak slots have to be the same than the guest because users can't change them. It is enedis data.
        contractType: 'OffPeaks2Seasons',
        offPeakSlots: [
          {
            end: 454,
            start: 64,
          },
          {
            end: 844,
            start: 754,
          },
        ],
      },
      chosenInverter: {
        automaticChoice: true,
        wantedCoefficients: {
          quality: 0.2,
          savingMoney: 0.8,
        },
      },
      chosenPanel: {
        automaticChoice: true,
        wantedCoefficients: {
          quality: 0.1,
          savingMoney: 0.2,
          power: 0.7,
        },
      },
    },
    before: async (editedQuickQuoteId: string) => {
      await prisma.quickQuote.create({
        data: {
          id: editedQuickQuoteId,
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
          customer: {
            connect: {
              usagePointId: USAGE_POINT_ID_GUEST,
            },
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
          chosenInvertersInDatabase: {
            create: [
              {
                inverterId: INVERTER_ID_ENPHASE,
                count: 30,
              },
            ],
          },
          installationPowerForPvgisProduction: 15,
          hourlyProduction: hourlyProductionCompress,
          powerLimit: 500,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 2',
          manuallyEnteredUsagePointId: USAGE_POINT_ID_GUEST,
        },
      })
    },
    isOutputValid: async (editedQuickQuoteId: string) => {
      const editedQuickQuote = await prisma.quickQuote.findUnique({
        where: { id: editedQuickQuoteId },
        select: {
          powerLimit: true,
          priceLimit: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          cableDistance: true,
          structureId: true,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: true,
          showTotalResellingRentability: true,
          customer: {
            select: {
              individualElectricityPrice: true,
            },
          },
          isAutomaticChoiceForInverters: true,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
        },
      })
      const expected = {
        powerLimit: 25,
        priceLimit: 45000,
        cableDistance: 50,
        bankLoan: 50000,
        bankLoanDuration: 15,
        bankLoanRate: 2.5,
        structureId: STRUCTURE_ID_ESDEC,
        batteryCapacityInkWh: 40000,
        batteryPrice: 35,
        isVirtualBattery: true,
        showExcessResellingRentability: true,
        showSelfSubsistenceRentability: false,
        showTotalResellingRentability: false,
        customer: {
          individualElectricityPrice: {
            price: {
              HCB: 0.2,
              HCH: 0.24,
              HPB: 0.29,
              HPH: 0.35,
            },
            contractType: 'OffPeaks2Seasons',
            offPeakSlots: [
              {
                end: 454,
                start: 64,
              },
              {
                end: 844,
                start: 754,
              },
            ],
          },
        },
        isAutomaticChoiceForInverters: true,
        inverterWantedCoefficientsQuality: 0.2,
        inverterWantedCoefficientsSavingMoney: 0.8,
        isAutomaticChoiceForPanels: true,
        panelWantedCoefficientsPower: 0.7,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsSavingMoney: 0.2,
      }
      expect(editedQuickQuote).toEqual(expected)
    },
  },
]

describe('Edit quick quotes', () => {
  const ctx = {
    user: {
      id: USER_ID,
      organizationId: ORGANIZATION_ID,
    },
  } as ProtectedProcedureContext

  beforeAll(async () => {
    await prisma.$connect()
    await seedTest()
  })
  afterAll(async () => {
    await deleteSeedTest()
    await prisma.$disconnect()
  })
  // increase the timeout to 10s (around 7s to do 1 test)
  jest.setTimeout(10000)
  editQuickQuoteTestCases.forEach(
    ({ description, isOutputValid, input, before }) => {
      it(description, async () => {
        await before(input.quickQuoteId)
        await editQuickQuoteHandler({ input, ctx })
        await isOutputValid(input.quickQuoteId)
      })
    },
  )
})
