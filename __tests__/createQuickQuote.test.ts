import { getDrivingDurationAndDistance } from '@/API/google/drivingAndDuration'
import { fetchPvgisData } from '@/API/pvgis/hourlyProduction'
import { PvgisData } from '@/API/pvgis/schema'
import { prisma } from '@/lib/prisma'
import {
  deleteSeedTest,
  ORGANIZATION_ID,
  seedTest,
  STRUCTURE_ID_ITAL,
  USER_ID,
} from '@/prisma/seed.test'
import { createGlobalDRInputType } from '@/server/routers/globalDR/globalDR.schema'
import { createGlobalDRHandler } from '@/server/routers/globalDR/handlers/create-quick-quote.handler'
import { ProtectedProcedureContext } from '@/server/trpc'
import '@testing-library/jest-dom'
import fs from 'fs'
import path from 'path'

jest.mock('@/API/google/drivingAndDuration', () => ({
  getDrivingDurationAndDistance: jest.fn(),
}))
jest.mock('@/API/pvgis/hourlyProduction', () => ({
  fetchPvgisData: jest.fn(),
}))

type CreateQuickQuoteTestCase = {
  description: string
  input: createGlobalDRInputType
  isOutputValid: (quickQuoteId: string) => Promise<void>
  initializeMock: () => Promise<void>
}

const initializeMockCreateQuickQuote = async () => {
  ;(getDrivingDurationAndDistance as jest.Mock).mockResolvedValue({
    drivingDistanceInKm: 10,
    drivingTimeInMinutes: 15,
  })

  const filePath = path.resolve('API/pvgis/pvgisResponseExample.json')
  const raw = await fs.promises.readFile(filePath, 'utf8')
  const json: PvgisData = JSON.parse(raw)
  ;(fetchPvgisData as jest.Mock).mockResolvedValue(json)
}

const createQuickQuoteTestCases: CreateQuickQuoteTestCase[] = [
  {
    description: 'should create a quick quote without guest and 1 surface',
    input: {
      quickQuoteName: 'Test Quick Quote',
      cableDistance: 15,
      installationLatitude: 48.8566,
      installationLongitude: 2.3522,
      usagePointId: 123456,
      surfaces: [
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [],
          orientation: 0,
          slope: 30,
        },
      ],
      wantedCoefficients: {
        quality: 0.1,
        power: 0.5,
        savingMoney: 0.4,
      },
      structureId: STRUCTURE_ID_ITAL,
    },
    isOutputValid: async (quickQuoteId: string) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          cableDistance: true,
          structureId: true,
          drivingDistanceKilometers: true,
          drivingTimeMinutes: true,
          installationLatitude: true,
          installationLongitude: true,
          organizationId: true,
          creatorId: true,
          surfaces: {
            select: {
              dimensionX: true,
              dimensionY: true,
              orientation: true,
              slope: true,
            },
          },
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          chosenPanelCountPerSurface: true,
          chosenPanelOrientationPerSurface: true,
          chosenPanelId: true,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
          chosenInvertersInDatabase: true,
          powerLimit: true,
          priceLimit: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          installationPowerForPvgisProduction: true,
          hourlyProduction: true,
          isConsentGiven: true,
          quickQuoteName: true,
          manuallyEnteredUsagePointId: true,
          customer: true,
          usagePointId: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          showSelfSubsistenceRentability: true,
          showExcessResellingRentability: true,
          showTotalResellingRentability: true,
        },
      })
      const expected = {
        cableDistance: 15,
        structureId: STRUCTURE_ID_ITAL,
        drivingDistanceKilometers: 10,
        drivingTimeMinutes: 15,
        installationLatitude: 48.8566,
        installationLongitude: 2.3522,
        organizationId: ORGANIZATION_ID,
        creatorId: USER_ID,
        surfaces: [
          {
            dimensionX: 15,
            dimensionY: 10,
            orientation: 0,
            slope: 30,
          },
        ],
        isAutomaticChoiceForPanels: true,
        panelWantedCoefficientsSavingMoney: 0.4,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsPower: 0.5,
        chosenPanelCountPerSurface: [],
        chosenPanelOrientationPerSurface: [],
        chosenPanelId: null,
        isAutomaticChoiceForInverters: true,
        inverterWantedCoefficientsSavingMoney: 0.8,
        inverterWantedCoefficientsQuality: 0.2,
        chosenInvertersInDatabase: [],
        powerLimit: 200,
        priceLimit: null,
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        isVirtualBattery: true,
        installationPowerForPvgisProduction: expect.any(Number),
        hourlyProduction: expect.any(Object),
        isConsentGiven: false,
        quickQuoteName: 'Test Quick Quote',
        manuallyEnteredUsagePointId: '123456',
        customer: null,
        usagePointId: null,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        showSelfSubsistenceRentability: true,
        showExcessResellingRentability: true,
        showTotalResellingRentability: true,
      }

      expect(quickQuote).toEqual(expected)
      if (!quickQuote) return // the error will be raise before if the quick quote does not exist
      expect(quickQuote.installationPowerForPvgisProduction).toBeGreaterThan(0)
      expect(quickQuote.hourlyProduction).not.toBeNull()
    },
    initializeMock: initializeMockCreateQuickQuote,
  },
  {
    description:
      'should create a quick quote without guest and 1 surface and 1 obstacle',
    input: {
      quickQuoteName: 'Test Quick Quote',
      cableDistance: 15,
      installationLatitude: 48.8566,
      installationLongitude: 2.3522,
      usagePointId: 123456,
      surfaces: [
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [
            {
              height: 2,
              width: 1,
              offSetX: 5,
              offSetY: 3,
            },
          ],
          orientation: 0,
          slope: 30,
        },
      ],
      wantedCoefficients: {
        quality: 0.1,
        power: 0.5,
        savingMoney: 0.4,
      },
      structureId: STRUCTURE_ID_ITAL,
    },
    isOutputValid: async (quickQuoteId: string) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          cableDistance: true,
          structureId: true,
          drivingDistanceKilometers: true,
          drivingTimeMinutes: true,
          installationLatitude: true,
          installationLongitude: true,
          organizationId: true,
          creatorId: true,
          surfaces: {
            select: {
              dimensionX: true,
              dimensionY: true,
              orientation: true,
              slope: true,
              obstacles: {
                select: {
                  height: true,
                  width: true,
                  offSetX: true,
                  offSetY: true,
                },
              },
            },
          },
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          chosenPanelCountPerSurface: true,
          chosenPanelOrientationPerSurface: true,
          chosenPanelId: true,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
          chosenInvertersInDatabase: true,
          powerLimit: true,
          priceLimit: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          installationPowerForPvgisProduction: true,
          hourlyProduction: true,
          isConsentGiven: true,
          quickQuoteName: true,
          manuallyEnteredUsagePointId: true,
          customer: true,
          usagePointId: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          showSelfSubsistenceRentability: true,
          showExcessResellingRentability: true,
          showTotalResellingRentability: true,
        },
      })
      const expected = {
        cableDistance: 15,
        structureId: STRUCTURE_ID_ITAL,
        drivingDistanceKilometers: 10,
        drivingTimeMinutes: 15,
        installationLatitude: 48.8566,
        installationLongitude: 2.3522,
        organizationId: ORGANIZATION_ID,
        creatorId: USER_ID,
        surfaces: [
          {
            dimensionX: 15,
            dimensionY: 10,
            orientation: 0,
            slope: 30,
            obstacles: [
              {
                height: 2,
                width: 1,
                offSetX: 5,
                offSetY: 3,
              },
            ],
          },
        ],
        isAutomaticChoiceForPanels: true,
        panelWantedCoefficientsSavingMoney: 0.4,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsPower: 0.5,
        chosenPanelCountPerSurface: [],
        chosenPanelOrientationPerSurface: [],
        chosenPanelId: null,
        isAutomaticChoiceForInverters: true,
        inverterWantedCoefficientsSavingMoney: 0.8,
        inverterWantedCoefficientsQuality: 0.2,
        chosenInvertersInDatabase: [],
        powerLimit: 200,
        priceLimit: null,
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        isVirtualBattery: true,
        installationPowerForPvgisProduction: expect.any(Number),
        hourlyProduction: expect.any(Object),
        isConsentGiven: false,
        quickQuoteName: 'Test Quick Quote',
        manuallyEnteredUsagePointId: '123456',
        customer: null,
        usagePointId: null,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        showSelfSubsistenceRentability: true,
        showExcessResellingRentability: true,
        showTotalResellingRentability: true,
      }

      expect(quickQuote).toEqual(expected)
      if (!quickQuote) return // the error will be raise before if the quick quote does not exist
      expect(quickQuote.installationPowerForPvgisProduction).toBeGreaterThan(0)
      expect(quickQuote.hourlyProduction).not.toBeNull()
    },
    initializeMock: initializeMockCreateQuickQuote,
  },
  {
    description: 'should create a quick quote without guest and 2 surfaces',
    input: {
      quickQuoteName: 'Test Quick Quote',
      cableDistance: 15,
      installationLatitude: 48.8566,
      installationLongitude: 2.3522,
      usagePointId: 123456,
      surfaces: [
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [],
          orientation: 0,
          slope: 30,
        },
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [],
          orientation: 0,
          slope: 30,
        },
      ],
      wantedCoefficients: {
        quality: 0.1,
        power: 0.5,
        savingMoney: 0.4,
      },
      structureId: STRUCTURE_ID_ITAL,
    },
    isOutputValid: async (quickQuoteId: string) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          cableDistance: true,
          structureId: true,
          drivingDistanceKilometers: true,
          drivingTimeMinutes: true,
          installationLatitude: true,
          installationLongitude: true,
          organizationId: true,
          creatorId: true,
          surfaces: {
            select: {
              dimensionX: true,
              dimensionY: true,
              orientation: true,
              slope: true,
              obstacles: true,
            },
          },
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          chosenPanelCountPerSurface: true,
          chosenPanelOrientationPerSurface: true,
          chosenPanelId: true,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
          chosenInvertersInDatabase: true,
          powerLimit: true,
          priceLimit: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          installationPowerForPvgisProduction: true,
          hourlyProduction: true,
          isConsentGiven: true,
          quickQuoteName: true,
          manuallyEnteredUsagePointId: true,
          customer: true,
          usagePointId: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          showSelfSubsistenceRentability: true,
          showExcessResellingRentability: true,
          showTotalResellingRentability: true,
        },
      })
      const expected = {
        cableDistance: 15,
        structureId: STRUCTURE_ID_ITAL,
        drivingDistanceKilometers: 10,
        drivingTimeMinutes: 15,
        installationLatitude: 48.8566,
        installationLongitude: 2.3522,
        organizationId: ORGANIZATION_ID,
        creatorId: USER_ID,
        surfaces: [
          {
            dimensionX: 15,
            dimensionY: 10,
            orientation: 0,
            slope: 30,
            obstacles: [],
          },
          {
            dimensionX: 15,
            dimensionY: 10,
            orientation: 0,
            slope: 30,
            obstacles: [],
          },
        ],
        isAutomaticChoiceForPanels: true,
        panelWantedCoefficientsSavingMoney: 0.4,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsPower: 0.5,
        chosenPanelCountPerSurface: [],
        chosenPanelOrientationPerSurface: [],
        chosenPanelId: null,
        isAutomaticChoiceForInverters: true,
        inverterWantedCoefficientsSavingMoney: 0.8,
        inverterWantedCoefficientsQuality: 0.2,
        chosenInvertersInDatabase: [],
        powerLimit: 200,
        priceLimit: null,
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        isVirtualBattery: true,
        installationPowerForPvgisProduction: expect.any(Number),
        hourlyProduction: expect.any(Object),
        isConsentGiven: false,
        quickQuoteName: 'Test Quick Quote',
        manuallyEnteredUsagePointId: '123456',
        customer: null,
        usagePointId: null,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        showSelfSubsistenceRentability: true,
        showExcessResellingRentability: true,
        showTotalResellingRentability: true,
      }
      expect(quickQuote).toEqual(expected)
      if (!quickQuote) return // the error will be raise before if the quick quote does not exist
      expect(quickQuote.installationPowerForPvgisProduction).toBeGreaterThan(0)
      expect(quickQuote.hourlyProduction).not.toBeNull()
    },
    initializeMock: initializeMockCreateQuickQuote,
  },
  {
    description:
      'should create a quick quote without guest and 2 surfaces and 2 obstacles',
    input: {
      quickQuoteName: 'Test Quick Quote',
      cableDistance: 15,
      installationLatitude: 48.8566,
      installationLongitude: 2.3522,
      usagePointId: 123456,
      surfaces: [
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [
            {
              height: 2,
              width: 1,
              offSetX: 5,
              offSetY: 3,
            },
            {
              height: 1,
              width: 1,
              offSetX: 10,
              offSetY: 5,
            },
          ],
          orientation: 0,
          slope: 30,
        },
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [
            {
              height: 3,
              width: 2,
              offSetX: 4,
              offSetY: 4,
            },
            {
              height: 1.5,
              width: 1,
              offSetX: 8,
              offSetY: 2,
            },
          ],
          orientation: 0,
          slope: 30,
        },
      ],
      wantedCoefficients: {
        quality: 0.1,
        power: 0.5,
        savingMoney: 0.4,
      },
      structureId: STRUCTURE_ID_ITAL,
    },
    isOutputValid: async (quickQuoteId: string) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          cableDistance: true,
          structureId: true,
          drivingDistanceKilometers: true,
          drivingTimeMinutes: true,
          installationLatitude: true,
          installationLongitude: true,
          organizationId: true,
          creatorId: true,
          surfaces: {
            select: {
              dimensionX: true,
              dimensionY: true,
              orientation: true,
              slope: true,
              obstacles: {
                select: {
                  height: true,
                  width: true,
                  offSetX: true,
                  offSetY: true,
                },
              },
            },
          },
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          chosenPanelCountPerSurface: true,
          chosenPanelOrientationPerSurface: true,
          chosenPanelId: true,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
          chosenInvertersInDatabase: true,
          powerLimit: true,
          priceLimit: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          installationPowerForPvgisProduction: true,
          hourlyProduction: true,
          isConsentGiven: true,
          quickQuoteName: true,
          manuallyEnteredUsagePointId: true,
          customer: true,
          usagePointId: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          showSelfSubsistenceRentability: true,
          showExcessResellingRentability: true,
          showTotalResellingRentability: true,
        },
      })
      const expected = {
        cableDistance: 15,
        structureId: STRUCTURE_ID_ITAL,
        drivingDistanceKilometers: 10,
        drivingTimeMinutes: 15,
        installationLatitude: 48.8566,
        installationLongitude: 2.3522,
        organizationId: ORGANIZATION_ID,
        creatorId: USER_ID,
        surfaces: [
          {
            dimensionX: 15,
            dimensionY: 10,
            orientation: 0,
            slope: 30,
            obstacles: [
              {
                height: 2,
                width: 1,
                offSetX: 5,
                offSetY: 3,
              },
              {
                height: 1,
                width: 1,
                offSetX: 10,
                offSetY: 5,
              },
            ],
          },
          {
            dimensionX: 15,
            dimensionY: 10,
            orientation: 0,
            slope: 30,
            obstacles: [
              {
                height: 3,
                width: 2,
                offSetX: 4,
                offSetY: 4,
              },
              {
                height: 1.5,
                width: 1,
                offSetX: 8,
                offSetY: 2,
              },
            ],
          },
        ],
        isAutomaticChoiceForPanels: true,
        panelWantedCoefficientsSavingMoney: 0.4,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsPower: 0.5,
        chosenPanelCountPerSurface: [],
        chosenPanelOrientationPerSurface: [],
        chosenPanelId: null,
        isAutomaticChoiceForInverters: true,
        inverterWantedCoefficientsSavingMoney: 0.8,
        inverterWantedCoefficientsQuality: 0.2,
        chosenInvertersInDatabase: [],
        powerLimit: 200,
        priceLimit: null,
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        isVirtualBattery: true,
        installationPowerForPvgisProduction: expect.any(Number),
        hourlyProduction: expect.any(Object),
        isConsentGiven: false,
        quickQuoteName: 'Test Quick Quote',
        manuallyEnteredUsagePointId: '123456',
        customer: null,
        usagePointId: null,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        showSelfSubsistenceRentability: true,
        showExcessResellingRentability: true,
        showTotalResellingRentability: true,
      }

      expect(quickQuote).toEqual(expected)
      if (!quickQuote) return // the error will be raise before if the quick quote does not exist
      expect(quickQuote.installationPowerForPvgisProduction).toBeGreaterThan(0)
      expect(quickQuote.hourlyProduction).not.toBeNull()
    },
    initializeMock: initializeMockCreateQuickQuote,
  },
  {
    description:
      'should create a quick quote without guest and with a very long cable distance',
    input: {
      quickQuoteName: 'Test Quick Quote',
      cableDistance: 200,
      installationLatitude: 48.8566,
      installationLongitude: 2.3522,
      usagePointId: 123456,
      surfaces: [
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [],
          orientation: 0,
          slope: 30,
        },
      ],
      wantedCoefficients: {
        quality: 0.1,
        power: 0.5,
        savingMoney: 0.4,
      },
      structureId: STRUCTURE_ID_ITAL,
    },
    isOutputValid: async (quickQuoteId: string) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          cableDistance: true,
          structureId: true,
          drivingDistanceKilometers: true,
          drivingTimeMinutes: true,
          installationLatitude: true,
          installationLongitude: true,
          organizationId: true,
          creatorId: true,
          surfaces: {
            select: {
              dimensionX: true,
              dimensionY: true,
              orientation: true,
              slope: true,
            },
          },
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          chosenPanelCountPerSurface: true,
          chosenPanelOrientationPerSurface: true,
          chosenPanelId: true,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
          chosenInvertersInDatabase: true,
          powerLimit: true,
          priceLimit: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          installationPowerForPvgisProduction: true,
          hourlyProduction: true,
          isConsentGiven: true,
          quickQuoteName: true,
          manuallyEnteredUsagePointId: true,
          customer: true,
          usagePointId: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          showSelfSubsistenceRentability: true,
          showExcessResellingRentability: true,
          showTotalResellingRentability: true,
        },
      })
      const expected = {
        cableDistance: 200,
        structureId: STRUCTURE_ID_ITAL,
        drivingDistanceKilometers: 10,
        drivingTimeMinutes: 15,
        installationLatitude: 48.8566,
        installationLongitude: 2.3522,
        organizationId: ORGANIZATION_ID,
        creatorId: USER_ID,
        surfaces: [
          {
            dimensionX: 15,
            dimensionY: 10,
            orientation: 0,
            slope: 30,
          },
        ],
        isAutomaticChoiceForPanels: true,
        panelWantedCoefficientsSavingMoney: 0.4,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsPower: 0.5,
        chosenPanelCountPerSurface: [],
        chosenPanelOrientationPerSurface: [],
        chosenPanelId: null,
        isAutomaticChoiceForInverters: true,
        inverterWantedCoefficientsSavingMoney: 0.8,
        inverterWantedCoefficientsQuality: 0.2,
        chosenInvertersInDatabase: [],
        powerLimit: 200,
        priceLimit: null,
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        isVirtualBattery: true,
        installationPowerForPvgisProduction: expect.any(Number),
        hourlyProduction: expect.any(Object),
        isConsentGiven: false,
        quickQuoteName: 'Test Quick Quote',
        manuallyEnteredUsagePointId: '123456',
        customer: null,
        usagePointId: null,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        showSelfSubsistenceRentability: true,
        showExcessResellingRentability: true,
        showTotalResellingRentability: true,
      }

      expect(quickQuote).toEqual(expected)
      if (!quickQuote) return // the error will be raise before if the quick quote does not exist
      expect(quickQuote.installationPowerForPvgisProduction).toBeGreaterThan(0)
      expect(quickQuote.hourlyProduction).not.toBeNull()
    },
    initializeMock: initializeMockCreateQuickQuote,
  },
  {
    description: 'should create a quick quote without guest and 1 big surface',
    input: {
      quickQuoteName: 'Test Quick Quote',
      cableDistance: 15,
      installationLatitude: 48.8566,
      installationLongitude: 2.3522,
      usagePointId: 123456,
      surfaces: [
        {
          dimension: {
            X: 150,
            Y: 100,
          },
          obstacles: [],
          orientation: 50,
          slope: 0,
        },
      ],
      wantedCoefficients: {
        quality: 0.1,
        power: 0.5,
        savingMoney: 0.4,
      },
      structureId: STRUCTURE_ID_ITAL,
    },
    isOutputValid: async (quickQuoteId: string) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: {
          cableDistance: true,
          structureId: true,
          drivingDistanceKilometers: true,
          drivingTimeMinutes: true,
          installationLatitude: true,
          installationLongitude: true,
          organizationId: true,
          creatorId: true,
          surfaces: {
            select: {
              dimensionX: true,
              dimensionY: true,
              orientation: true,
              slope: true,
            },
          },
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsSavingMoney: true,
          panelWantedCoefficientsQuality: true,
          panelWantedCoefficientsPower: true,
          chosenPanelCountPerSurface: true,
          chosenPanelOrientationPerSurface: true,
          chosenPanelId: true,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsSavingMoney: true,
          inverterWantedCoefficientsQuality: true,
          chosenInvertersInDatabase: true,
          powerLimit: true,
          priceLimit: true,
          batteryCapacityInkWh: true,
          batteryPrice: true,
          isVirtualBattery: true,
          installationPowerForPvgisProduction: true,
          hourlyProduction: true,
          isConsentGiven: true,
          quickQuoteName: true,
          manuallyEnteredUsagePointId: true,
          customer: true,
          usagePointId: true,
          bankLoan: true,
          bankLoanDuration: true,
          bankLoanRate: true,
          showSelfSubsistenceRentability: true,
          showExcessResellingRentability: true,
          showTotalResellingRentability: true,
        },
      })
      const expected = {
        cableDistance: 15,
        structureId: STRUCTURE_ID_ITAL,
        drivingDistanceKilometers: 10,
        drivingTimeMinutes: 15,
        installationLatitude: 48.8566,
        installationLongitude: 2.3522,
        organizationId: ORGANIZATION_ID,
        creatorId: USER_ID,
        surfaces: [
          {
            dimensionX: 150,
            dimensionY: 100,
            orientation: 50,
            slope: 0,
          },
        ],
        isAutomaticChoiceForPanels: true,
        panelWantedCoefficientsSavingMoney: 0.4,
        panelWantedCoefficientsQuality: 0.1,
        panelWantedCoefficientsPower: 0.5,
        chosenPanelCountPerSurface: [],
        chosenPanelOrientationPerSurface: [],
        chosenPanelId: null,
        isAutomaticChoiceForInverters: true,
        inverterWantedCoefficientsSavingMoney: 0.8,
        inverterWantedCoefficientsQuality: 0.2,
        chosenInvertersInDatabase: [],
        powerLimit: 200,
        priceLimit: null,
        batteryCapacityInkWh: 0,
        batteryPrice: 0,
        isVirtualBattery: true,
        installationPowerForPvgisProduction: expect.any(Number),
        hourlyProduction: expect.any(Object),
        isConsentGiven: false,
        quickQuoteName: 'Test Quick Quote',
        manuallyEnteredUsagePointId: '123456',
        customer: null,
        usagePointId: null,
        bankLoan: null,
        bankLoanDuration: null,
        bankLoanRate: null,
        showSelfSubsistenceRentability: true,
        showExcessResellingRentability: true,
        showTotalResellingRentability: true,
      }

      expect(quickQuote).toEqual(expected)
      if (!quickQuote) return // the error will be raise before if the quick quote does not exist
      expect(quickQuote.installationPowerForPvgisProduction).toBeGreaterThan(0)
      expect(quickQuote.hourlyProduction).not.toBeNull()
    },
    initializeMock: initializeMockCreateQuickQuote,
  },
  {
    description:
      'should create a quick quote linked to an existing guest. It changes the guest individual electricity price in the same time',
    input: {
      quickQuoteName: 'Test Quick Quote',
      cableDistance: 15,
      installationLatitude: 48.8566,
      installationLongitude: 2.3522,
      usagePointId: 14511432685873,
      surfaces: [
        {
          dimension: {
            X: 15,
            Y: 10,
          },
          obstacles: [],
          orientation: 0,
          slope: 30,
        },
      ],
      wantedCoefficients: {
        quality: 0.1,
        power: 0.5,
        savingMoney: 0.4,
      },
      structureId: STRUCTURE_ID_ITAL,
      individualElectricityPrice: {
        price: {
          HCB: 0.12,
          HCH: 0.15,
          HPB: 0.23,
          HPH: 0.28,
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
    isOutputValid: async (quickQuoteId: string) => {
      const quickQuote = await prisma.quickQuote.findUnique({
        where: { id: quickQuoteId },
        select: { customer: { select: { usagePointId: true } } },
      })
      expect(quickQuote).not.toBeNull()
      if (!quickQuote) return
      expect(quickQuote.customer).not.toBeNull()
      expect(quickQuote.customer).toBeDefined()
      if (!quickQuote.customer) return
      const customer = await prisma.guest.findUnique({
        where: { usagePointId: quickQuote.customer.usagePointId },
        select: { individualElectricityPrice: true },
      })
      const expected = {
        price: {
          HCB: 0.12,
          HCH: 0.15,
          HPB: 0.23,
          HPH: 0.28,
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
      }
      expect(customer?.individualElectricityPrice).toEqual(expected)
    },
    initializeMock: initializeMockCreateQuickQuote,
  },
]

const ctx = {
  user: {
    id: USER_ID,
    organizationId: ORGANIZATION_ID,
  },
} as ProtectedProcedureContext

describe('Create quick quotes', () => {
  beforeAll(async () => {
    await prisma.$connect()
    await seedTest()
  })
  afterAll(async () => {
    await deleteSeedTest()
    await prisma.$disconnect()
  })
  beforeEach(() => {
    jest.clearAllMocks() // Clear mocks before each test
  })
  // increase the timeout to 10s (around 7s to do 1 test)
  jest.setTimeout(10000)
  createQuickQuoteTestCases.forEach(
    ({ description, isOutputValid, input, initializeMock }) => {
      it(description, async () => {
        await initializeMock()
        const quickQuoteId = await createGlobalDRHandler({ input, ctx })
        await isOutputValid(quickQuoteId)
      })
    },
  )
})
