import { prisma } from '@/lib/prisma'
import {
  deleteSeedTest,
  ORGANIZATION_ID,
  seedTest,
  USAGE_POINT_ID_GUEST,
  USER_ID,
} from '@/prisma/seed.test'
import { deleteQuickQuoteHandler } from '@/server/routers/globalDR/handlers/delete-quick-quote.handler'
import { ProtectedProcedureContext } from '@/server/trpc'

type DeleteFrozenQuickQuoteTestCase = {
  description: string
  input: { quickQuoteId: string; isFrozen: true }
  isOutputValid: (quickQuoteId: string) => Promise<boolean>
  before: (quickQuoteId: string) => Promise<void>
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const deleteFrozenQuickQuoteTestCases: DeleteFrozenQuickQuoteTestCase[] = [
  {
    description: 'should delete a frozen quick quote without guest, 1 surface',
    input: { quickQuoteId: 'frozen-quick-quote-1', isFrozen: true },
    isOutputValid: async (quickQuoteId: string) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })
      expect(frozenQuickQuote).toBeNull()
      return true
    },
    before: async (quickQuoteId: string) => {
      await prisma.frozenQuickQuote.create({
        data: {
          id: quickQuoteId,
          organization: {
            connect: {
              id: ORGANIZATION_ID,
            },
          },
          creatorName: 'Test User',
          createdAt: new Date('2023-01-01T00:00:00.000Z'),
          isConsentGiven: false,
          cableDistance: 50,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Quick Quote 1',
          manuallyEnteredUsagePointId: '515151515',
          cablePrice: 500,
          chosenPanelLabel: 'Meyer Burger',
          chosenPanelModel: 'Black-400',
          excessResellingStateSubsidies: 550,
          fuseBoxPrice: 800,
          inverterLabel: 'Enphase',
          inverterTotalPrice: 1200,
          isMicroInverter: true,
          laborPrice: 3000,
          otherPrice: 400,
          pvArrayPrice: 10000,
          selfSubsistenceStateSubsidies: 750,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: false,
          showTotalResellingRentability: true,
          structureLabel: 'Esdec',
          totalPower: 6000,
          totalPrice: 17000,
          totalResellingRentabilityMonths: 85,
          totalResellingStateSubsidies: 550,
          cumulativeIncomesNoLoanExcessReselling: [
            -30000, -27000, -24000, -21000, -18000, -15000, -12000, -9000,
            -6000, -3000, 0, 3000, 6000, 9000, 12000, 15000, 18000, 21000,
            24000, 27000, 30000,
          ],
          cumulativeIncomesNoLoanSelfSubsistence: [
            -32000, -29000, -26000, -23000, -20000, -17000, -14000, -11000,
            -8000, -5000, -2000, 1000, 4000, 7000, 10000, 13000, 16000, 19000,
            22000, 25000, 28000,
          ],
          cumulativeIncomesNoLoanTotalReselling: [
            -28000, -25000, -22000, -19000, -16000, -13000, -10000, -7000,
            -4000, -1000, 2000, 5000, 8000, 11000, 14000, 17000, 20000, 23000,
            26000, 29000, 32000,
          ],
          frozenSurfaces: {
            create: {
              dimensionX: 13,
              dimensionY: 12,
              slope: 30,
              layout: 'PORTRAIT',
              panelNumberOnSurface: 30,
              pricePerWc: 1.5,
              totalPowerOnSurface: 6000,
              surfaceOrientation: 50,
              totalPriceOnSurface: 9000,
              weightPerSquaredMeter: 10,
            },
          },
          inverterModels: ['Core i2', 'Core iQ7'],
          numberOfInverterModels: [10, 1],
          monthlyConsumptionProductionAverage: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                averageConsumption: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
                averageProduction: [
                  400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950,
                  1000, 1050, 1100, 1150, 1200, 1250, 1300, 1350, 1400, 1450,
                  1500, 1550,
                ],
                day1: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
                day2: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
                day3: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
                day4: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
                day5: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
                day6: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
                day7: [
                  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                  0, 0, 0,
                ],
              })),
            },
          },
          monthlyTotalConsumptionProduction: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                totalConsumption: 0,
                totalProduction: (monthIndex + 1) * 10000,
              })),
            },
          },
        },
      })
    },
  },
  {
    description:
      'should delete a frozen quick quote without guest, 1 surface and 1 obstacle',
    input: { quickQuoteId: 'frozen-quick-quote-2', isFrozen: true },
    isOutputValid: async (quickQuoteId: string) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })

      expect(frozenQuickQuote).toBeNull()
      return true
    },
    before: async (quickQuoteId) => {
      await prisma.frozenQuickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creatorName: 'Test User',
          createdAt: new Date('2023-01-01T00:00:00.000Z'),
          isConsentGiven: false,
          cableDistance: 50,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          quickQuoteName: 'Frozen Quick Quote 2',
          manuallyEnteredUsagePointId: '515151515',
          cablePrice: 500,
          chosenPanelLabel: 'Meyer Burger',
          chosenPanelModel: 'Black-400',
          excessResellingStateSubsidies: 550,
          fuseBoxPrice: 800,
          inverterLabel: 'Enphase',
          inverterTotalPrice: 1200,
          isMicroInverter: true,
          laborPrice: 3000,
          otherPrice: 400,
          pvArrayPrice: 10000,
          selfSubsistenceStateSubsidies: 750,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: false,
          showTotalResellingRentability: true,
          structureLabel: 'Esdec',
          totalPower: 6000,
          totalPrice: 17000,
          totalResellingRentabilityMonths: 85,
          totalResellingStateSubsidies: 550,
          cumulativeIncomesNoLoanExcessReselling: [
            -30000, -27000, -24000, -21000, -18000, -15000, -12000, -9000,
            -6000, -3000, 0, 3000, 6000, 9000, 12000, 15000, 18000, 21000,
            24000, 27000, 30000,
          ],
          cumulativeIncomesNoLoanSelfSubsistence: [
            -32000, -29000, -26000, -23000, -20000, -17000, -14000, -11000,
            -8000, -5000, -2000, 1000, 4000, 7000, 10000, 13000, 16000, 19000,
            22000, 25000, 28000,
          ],
          cumulativeIncomesNoLoanTotalReselling: [
            -28000, -25000, -22000, -19000, -16000, -13000, -10000, -7000,
            -4000, -1000, 2000, 5000, 8000, 11000, 14000, 17000, 20000, 23000,
            26000, 29000, 32000,
          ],
          frozenSurfaces: {
            create: {
              dimensionX: 13,
              dimensionY: 12,
              slope: 30,
              layout: 'PORTRAIT',
              panelNumberOnSurface: 30,
              pricePerWc: 1.5,
              totalPowerOnSurface: 6000,
              surfaceOrientation: 0,
              totalPriceOnSurface: 9000,
              weightPerSquaredMeter: 10,
              frozenObstacles: {
                create: {
                  offSetX: 2,
                  offSetY: 2,
                  width: 2,
                  height: 2,
                },
              },
            },
          },
          inverterModels: ['Core i2'],
          numberOfInverterModels: [10],
          monthlyConsumptionProductionAverage: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                averageConsumption: Array(24).fill(0),
                averageProduction: Array(24).fill((monthIndex + 1) * 50),
                day1: Array(24).fill(0),
                day2: Array(24).fill(0),
                day3: Array(24).fill(0),
                day4: Array(24).fill(0),
                day5: Array(24).fill(0),
                day6: Array(24).fill(0),
                day7: Array(24).fill(0),
              })),
            },
          },
          monthlyTotalConsumptionProduction: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                totalConsumption: 0,
                totalProduction: (monthIndex + 1) * 10000,
              })),
            },
          },
        },
      })
    },
  },
  {
    description:
      'should delete a frozen quick quote without guest and 2 surfaces',
    input: { quickQuoteId: 'frozen-quick-quote-3', isFrozen: true },
    isOutputValid: async (quickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })
      expect(frozenQuickQuote).toBeNull()
      return true
    },
    before: async (quickQuoteId) => {
      await prisma.frozenQuickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creatorName: 'Test User',
          quickQuoteName: 'Frozen Quick Quote 3',
          frozenSurfaces: {
            create: [
              {
                dimensionX: 13,
                dimensionY: 12,
                slope: 30,
                layout: 'PORTRAIT',
                panelNumberOnSurface: 30,
                pricePerWc: 1.5,
                totalPowerOnSurface: 6000,
                surfaceOrientation: 0,
                totalPriceOnSurface: 9000,
                weightPerSquaredMeter: 10,
              },
              {
                dimensionX: 10,
                dimensionY: 8,
                slope: 45,
                layout: 'LANDSCAPE',
                panelNumberOnSurface: 20,
                pricePerWc: 1.5,
                totalPowerOnSurface: 4000,
                surfaceOrientation: 90,
                totalPriceOnSurface: 6000,
                weightPerSquaredMeter: 10,
              },
            ],
          },
          createdAt: new Date('2023-01-01T00:00:00.000Z'),
          isConsentGiven: false,
          cableDistance: 50,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          manuallyEnteredUsagePointId: '515151515',
          cablePrice: 500,
          chosenPanelLabel: 'Meyer Burger',
          chosenPanelModel: 'Black-400',
          excessResellingStateSubsidies: 550,
          fuseBoxPrice: 800,
          inverterLabel: 'Enphase',
          inverterTotalPrice: 1200,
          isMicroInverter: true,
          laborPrice: 3000,
          otherPrice: 400,
          pvArrayPrice: 10000,
          selfSubsistenceStateSubsidies: 750,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: false,
          showTotalResellingRentability: true,
          structureLabel: 'Esdec',
          totalPower: 6000,
          totalPrice: 17000,
          totalResellingRentabilityMonths: 85,
          totalResellingStateSubsidies: 550,
          cumulativeIncomesNoLoanExcessReselling: [
            -30000, -27000, -24000, -21000, -18000, -15000, -12000, -9000,
            -6000, -3000, 0, 3000, 6000, 9000, 12000, 15000, 18000, 21000,
            24000, 27000, 30000,
          ],
          cumulativeIncomesNoLoanSelfSubsistence: [
            -32000, -29000, -26000, -23000, -20000, -17000, -14000, -11000,
            -8000, -5000, -2000, 1000, 4000, 7000, 10000, 13000, 16000, 19000,
            22000, 25000, 28000,
          ],
          cumulativeIncomesNoLoanTotalReselling: [
            -28000, -25000, -22000, -19000, -16000, -13000, -10000, -7000,
            -4000, -1000, 2000, 5000, 8000, 11000, 14000, 17000, 20000, 23000,
            26000, 29000, 32000,
          ],
          inverterModels: ['Core i2'],
          numberOfInverterModels: [10],
          monthlyConsumptionProductionAverage: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                averageConsumption: Array(24).fill(0),
                averageProduction: Array(24).fill((monthIndex + 1) * 50),
                day1: Array(24).fill(0),
                day2: Array(24).fill(0),
                day3: Array(24).fill(0),
                day4: Array(24).fill(0),
                day5: Array(24).fill(0),
                day6: Array(24).fill(0),
                day7: Array(24).fill(0),
              })),
            },
          },
          monthlyTotalConsumptionProduction: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                totalConsumption: 0,
                totalProduction: (monthIndex + 1) * 10000,
              })),
            },
          },
        },
      })
    },
  },
  {
    description:
      'should delete a frozen quick quote without guest and 2 surfaces and 2 obstacles',
    input: { quickQuoteId: 'frozen-quick-quote-4', isFrozen: true },
    isOutputValid: async (quickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true, // just check existence
        },
      })

      expect(frozenQuickQuote).toBeNull()
      return true
    },
    before: async (quickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creatorName: 'Test User',
          quickQuoteName: 'Frozen Quick Quote 4',
          frozenSurfaces: {
            create: {
              dimensionX: 13,
              dimensionY: 12,
              slope: 30,
              layout: 'PORTRAIT',
              panelNumberOnSurface: 30,
              pricePerWc: 1.5,
              totalPowerOnSurface: 6000,
              surfaceOrientation: 0,
              totalPriceOnSurface: 9000,
              weightPerSquaredMeter: 10,
            },
          },
          createdAt: new Date('2023-01-01T00:00:00.000Z'),
          isConsentGiven: false,
          cableDistance: 50,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          manuallyEnteredUsagePointId: '515151515',
          cablePrice: 500,
          chosenPanelLabel: 'Meyer Burger',
          chosenPanelModel: 'Black-400',
          excessResellingStateSubsidies: 550,
          fuseBoxPrice: 800,
          inverterLabel: 'Enphase',
          inverterTotalPrice: 1200,
          isMicroInverter: true,
          laborPrice: 3000,
          otherPrice: 400,
          pvArrayPrice: 10000,
          selfSubsistenceStateSubsidies: 750,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: false,
          showTotalResellingRentability: true,
          structureLabel: 'Esdec',
          totalPower: 6000,
          totalPrice: 17000,
          totalResellingRentabilityMonths: 85,
          totalResellingStateSubsidies: 550,
          cumulativeIncomesNoLoanExcessReselling: [
            -30000, -27000, -24000, -21000, -18000, -15000, -12000, -9000,
            -6000, -3000, 0, 3000, 6000, 9000, 12000, 15000, 18000, 21000,
            24000, 27000, 30000,
          ],
          cumulativeIncomesNoLoanSelfSubsistence: [
            -32000, -29000, -26000, -23000, -20000, -17000, -14000, -11000,
            -8000, -5000, -2000, 1000, 4000, 7000, 10000, 13000, 16000, 19000,
            22000, 25000, 28000,
          ],
          cumulativeIncomesNoLoanTotalReselling: [
            -28000, -25000, -22000, -19000, -16000, -13000, -10000, -7000,
            -4000, -1000, 2000, 5000, 8000, 11000, 14000, 17000, 20000, 23000,
            26000, 29000, 32000,
          ],
          inverterModels: ['Core i2'],
          numberOfInverterModels: [10],
          monthlyConsumptionProductionAverage: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                averageConsumption: Array(24).fill(0),
                averageProduction: Array(24).fill((monthIndex + 1) * 50),
                day1: Array(24).fill(0),
                day2: Array(24).fill(0),
                day3: Array(24).fill(0),
                day4: Array(24).fill(0),
                day5: Array(24).fill(0),
                day6: Array(24).fill(0),
                day7: Array(24).fill(0),
              })),
            },
          },
          monthlyTotalConsumptionProduction: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                totalConsumption: 0,
                totalProduction: (monthIndex + 1) * 10000,
              })),
            },
          },
        },
      })
      const surface2 = await prisma.frozenSurface.create({
        data: {
          frozenQuickQuote: { connect: { id: frozenQuickQuote.id } },
          surfaceOrientation: 0,
          slope: 30,
          dimensionX: 13,
          dimensionY: 12,
          layout: 'LANDSCAPE',
          panelNumberOnSurface: 30,
          pricePerWc: 1.5,
          totalPowerOnSurface: 6000,
          totalPriceOnSurface: 9000,
          weightPerSquaredMeter: 10,
          frozenObstacles: {
            create: [
              { offSetX: 2, offSetY: 2, width: 2, height: 2 },
              { offSetX: 1, offSetY: 1, width: 3, height: 3 },
            ],
          },
        },
      })
    },
  },
  {
    description: 'should delete a frozen quick quote with a guest',
    input: { quickQuoteId: 'frozen-quick-quote-5', isFrozen: true },
    isOutputValid: async (quickQuoteId) => {
      const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          id: true,
        },
      })
      expect(frozenQuickQuote).toBeNull()
      return true
    },
    before: async (quickQuoteId) => {
      await prisma.frozenQuickQuote.create({
        data: {
          id: quickQuoteId,
          organization: { connect: { id: ORGANIZATION_ID } },
          creatorName: 'Test User',
          quickQuoteName: 'Frozen Quick Quote 5',
          customer: { connect: { usagePointId: USAGE_POINT_ID_GUEST } },
          frozenSurfaces: {
            create: {
              surfaceOrientation: 0,
              slope: 30,
              dimensionX: 13,
              dimensionY: 12,
              layout: 'PORTRAIT',
              panelNumberOnSurface: 34,
              pricePerWc: 1.01,
              totalPowerOnSurface: 5,
              totalPriceOnSurface: 4000,
              weightPerSquaredMeter: 5,
            },
          },
          isConsentGiven: true,
          cableDistance: 50,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsPower: 0.3,
          panelWantedCoefficientsQuality: 0.6,
          panelWantedCoefficientsSavingMoney: 0.1,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality: 0.5,
          inverterWantedCoefficientsSavingMoney: 0.2,
          batteryCapacityInkWh: 0,
          batteryPrice: 0,
          isVirtualBattery: false,
          manuallyEnteredUsagePointId: 'usage-point-guest',
          cablePrice: 500,
          chosenPanelLabel: 'Meyer Burger',
          chosenPanelModel: 'Black-400',
          excessResellingStateSubsidies: 550,
          fuseBoxPrice: 800,
          inverterLabel: 'Enphase',
          inverterTotalPrice: 1200,
          isMicroInverter: true,
          laborPrice: 3000,
          otherPrice: 400,
          pvArrayPrice: 10000,
          selfSubsistenceStateSubsidies: 750,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: false,
          showTotalResellingRentability: true,
          structureLabel: 'Esdec',
          totalPower: 6000,
          totalPrice: 17000,
          totalResellingRentabilityMonths: 85,
          totalResellingStateSubsidies: 550,
          cumulativeIncomesNoLoanExcessReselling: [
            -30000, -27000, -24000, -21000, -18000, -15000, -12000, -9000,
            -6000, -3000, 0, 3000, 6000, 9000, 12000, 15000, 18000, 21000,
            24000, 27000, 30000,
          ],
          cumulativeIncomesNoLoanSelfSubsistence: [
            -32000, -29000, -26000, -23000, -20000, -17000, -14000, -11000,
            -8000, -5000, -2000, 1000, 4000, 7000, 10000, 13000, 16000, 19000,
            22000, 25000, 28000,
          ],
          cumulativeIncomesNoLoanTotalReselling: [
            -28000, -25000, -22000, -19000, -16000, -13000, -10000, -7000,
            -4000, -1000, 2000, 5000, 8000, 11000, 14000, 17000, 20000, 23000,
            26000, 29000, 32000,
          ],
          inverterModels: ['Core i2'],
          numberOfInverterModels: [10],
          monthlyConsumptionProductionAverage: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                averageConsumption: Array(24).fill(0),
                averageProduction: Array(24).fill((monthIndex + 1) * 50),
                day1: Array(24).fill(0),
                day2: Array(24).fill(0),
                day3: Array(24).fill(0),
                day4: Array(24).fill(0),
                day5: Array(24).fill(0),
                day6: Array(24).fill(0),
                day7: Array(24).fill(0),
              })),
            },
          },
          monthlyTotalConsumptionProduction: {
            createMany: {
              data: Array.from({ length: 12 }, (_, monthIndex) => ({
                month: MONTHS[monthIndex],
                totalConsumption: 0,
                totalProduction: (monthIndex + 1) * 10000,
              })),
            },
          },
          createdAt: new Date('2023-01-01T00:00:00.000Z'),
        },
      })
    },
  },
  // ...more test cases can be added here...
  // add a test case for battery and bank loan
]

describe('Delete frozen quick quotes', () => {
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

  deleteFrozenQuickQuoteTestCases.forEach(
    ({ description, isOutputValid, input, before }) => {
      it(description, async () => {
        await before(input.quickQuoteId)
        await deleteQuickQuoteHandler({
          input,
          ctx,
        })
        expect(await isOutputValid(input.quickQuoteId)).toBe(true)
      })
    },
  )
})
