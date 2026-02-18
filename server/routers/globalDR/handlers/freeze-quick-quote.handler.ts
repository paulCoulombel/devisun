import { prisma } from '@/lib/prisma'
import { GlobalDR } from '@/objects/GlobalDR'
import { HourlyConsumption, HourlyProduction } from '@/objects/type'
import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import { setYear } from 'date-fns'
import { gunzipSync } from 'zlib'
import { z } from 'zod'
import {
  freezeQuickQuoteHandlerInputType,
  globalDRBuildSchema,
} from '../globalDR.schema'

export const freezeQuickQuoteHandler = async ({
  input,
  ctx,
}: {
  input: freezeQuickQuoteHandlerInputType
  ctx: ProtectedProcedureContext
}) => {
  const { quickQuoteId } = input
  // Fetch the quick quote
  const existingQuickQuote = await prisma.quickQuote.findUnique({
    where: {
      id: quickQuoteId,
      organizationId: ctx.user.organizationId,
    },
    select: {
      batteryCapacityInkWh: true,
      batteryPrice: true,
      isVirtualBattery: true,
      creator: {
        select: {
          lastName: true,
          firstName: true,
        },
      },
      organizationId: true,
      structureId: true,
      cableDistance: true,
      drivingDistanceKilometers: true,
      drivingTimeMinutes: true,
      installationLatitude: true,
      installationLongitude: true,
      quickQuoteName: true,
      isAutomaticChoiceForPanels: true,
      panelWantedCoefficientsPower: true,
      panelWantedCoefficientsQuality: true,
      panelWantedCoefficientsSavingMoney: true,
      chosenPanelCountPerSurface: true,
      chosenPanelOrientationPerSurface: true,
      chosenPanelId: true,
      isAutomaticChoiceForInverters: true,
      inverterWantedCoefficientsQuality: true,
      inverterWantedCoefficientsSavingMoney: true,
      chosenInvertersInDatabase: { select: { inverterId: true, count: true } },
      createdAt: true,
      surfaces: {
        select: {
          orientation: true,
          slope: true,
          dimensionX: true,
          dimensionY: true,
          obstacles: {
            select: {
              offSetX: true,
              offSetY: true,
              width: true,
              height: true,
            },
          },
        },
      },
      imageWithSolarPotential: true,
      powerLimit: true,
      priceLimit: true,
      installationPowerForPvgisProduction: true,
      hourlyProduction: true,
      isConsentGiven: true,
      usagePointId: true,
      customer: {
        select: {
          hourlyConsumption: true,
          usagePointId: true,
          individualElectricityPrice: true,
        },
      },
      showExcessResellingRentability: true,
      showTotalResellingRentability: true,
      showSelfSubsistenceRentability: true,
      bankLoan: true,
      bankLoanDuration: true,
      bankLoanRate: true,
    },
  })
  if (!existingQuickQuote)
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Quick quote not found or user unauthorized',
    })

  // We build the globalDR object
  const allDataToMakeGlobalDR: z.infer<typeof globalDRBuildSchema> = {
    ...existingQuickQuote,
    individualElectricityPrice: existingQuickQuote.customer
      ?.individualElectricityPrice
      ? existingQuickQuote.customer.individualElectricityPrice
      : undefined,
    surfaces: existingQuickQuote.surfaces.map((surface) => ({
      ...surface,
      dimension: {
        X: surface.dimensionX,
        Y: surface.dimensionY,
      },
    })) as any,
    chosenPanel: existingQuickQuote.isAutomaticChoiceForInverters
      ? {
          automaticChoice: true,
          wantedCoefficients: {
            power: existingQuickQuote.panelWantedCoefficientsPower,
            quality: existingQuickQuote.panelWantedCoefficientsQuality,
            savingMoney: existingQuickQuote.panelWantedCoefficientsSavingMoney,
          },
        }
      : {
          automaticChoice: false,
          wantedCoefficients: {
            power: existingQuickQuote.panelWantedCoefficientsPower,
            quality: existingQuickQuote.panelWantedCoefficientsQuality,
            savingMoney: existingQuickQuote.panelWantedCoefficientsSavingMoney,
          },
          panelId: existingQuickQuote.chosenPanelId as string,
          characteristicsPerSurface:
            existingQuickQuote.chosenPanelCountPerSurface.map(
              (count, index) => {
                return {
                  orientation: existingQuickQuote
                    .chosenPanelOrientationPerSurface[index] as
                    | 'LANDSCAPE'
                    | 'PORTRAIT',
                  count,
                }
              },
            ),
        },
    chosenInverter: existingQuickQuote.isAutomaticChoiceForInverters
      ? {
          automaticChoice: true,
          wantedCoefficients: {
            quality: existingQuickQuote.inverterWantedCoefficientsQuality,
            savingMoney:
              existingQuickQuote.inverterWantedCoefficientsSavingMoney,
          },
        }
      : {
          automaticChoice: false,
          wantedCoefficients: {
            quality: existingQuickQuote.inverterWantedCoefficientsQuality,
            savingMoney:
              existingQuickQuote.inverterWantedCoefficientsSavingMoney,
          },
          invertersCombination: existingQuickQuote.chosenInvertersInDatabase,
        },
    battery: {
      capacityInkWh: existingQuickQuote.batteryCapacityInkWh,
      isVirtual: existingQuickQuote.isVirtualBattery,
      price: existingQuickQuote.batteryPrice,
    },
    powerLimit: existingQuickQuote.powerLimit,
    isConsentGiven: existingQuickQuote.isConsentGiven,
    cableDistance: existingQuickQuote.cableDistance,
    drivingDistanceInKm: existingQuickQuote.drivingDistanceKilometers,
    drivingTimeInMinutes: existingQuickQuote.drivingTimeMinutes,
    installationLatitude: existingQuickQuote.installationLatitude,
    installationLongitude: existingQuickQuote.installationLongitude,
    structureId: existingQuickQuote.structureId,
    quickQuoteName: existingQuickQuote.quickQuoteName,
    organizationId: existingQuickQuote.organizationId,
    hourlyProduction: existingQuickQuote.hourlyProduction
      ? JSON.parse(
          gunzipSync(existingQuickQuote.hourlyProduction).toString('utf8'),
        ).map(({ date, production }: { date: string; production: number }) => ({
          date: new Date(date),
          production,
        }))
      : undefined,
    hourlyConsumption: existingQuickQuote.customer?.hourlyConsumption
      ? JSON.parse(
          gunzipSync(existingQuickQuote.customer.hourlyConsumption).toString(
            'utf8',
          ),
        ).map(
          ({ consumption, date }: { consumption: number; date: string }) => ({
            consumption,
            date: new Date(date),
          }),
        )
      : undefined,
    needPvgisApiCall: false,
    priceLimit: !existingQuickQuote.priceLimit
      ? undefined
      : existingQuickQuote.priceLimit,
    bankLoan:
      existingQuickQuote.bankLoan &&
      existingQuickQuote.bankLoanDuration &&
      existingQuickQuote.bankLoanRate
        ? {
            amount: existingQuickQuote.bankLoan,
            duration: existingQuickQuote.bankLoanDuration,
            rate: existingQuickQuote.bankLoanRate,
          }
        : undefined,
  }

  const validatedQuickQuote = globalDRBuildSchema.safeParse(
    allDataToMakeGlobalDR,
  )

  if (!validatedQuickQuote.success) {
    console.error(validatedQuickQuote.error)
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Error while fetching quick quote',
    })
  }
  const globalDRObject = await GlobalDR.build({
    ...validatedQuickQuote.data,
    hourlyProduction: validatedQuickQuote.data
      .hourlyProduction as HourlyProduction,
    hourlyConsumption: validatedQuickQuote.data
      .hourlyConsumption as HourlyConsumption,
    isFittingPriceLimit: false,
  })

  const priceDetails = globalDRObject.computePriceDetails()
  // We fetch all the data we need to create a frozen quick quote
  const totalResellingRentability =
    globalDRObject.calculateTotalResellingRentabilityPaybackPeriod()
  const excessResellingStateSubsidies =
    await globalDRObject.calculateStateSubsidiesExcessReselling(
      globalDRObject.panelCharacteristics.chosenPanelData.totalPower,
    )
  const selfSubsistenceStateSubsidies =
    await globalDRObject.calculateStateSubsidiesSelfSubsistence(
      globalDRObject.panelCharacteristics.chosenPanelData.totalPower,
    )
  const totalResellingStateSubsidies =
    globalDRObject.calculateStateSubsidiesTotalReselling()
  const cumulativeIncomesNoLoanTotalReselling =
    globalDRObject.rentabilityTotalReselling
      ? globalDRObject.rentabilityTotalReselling.calculateCumulativeIncomesNoLoan()
      : []
  const cumulativeIncomesWithLoanTotalReselling =
    existingQuickQuote.bankLoan &&
    existingQuickQuote.bankLoanDuration &&
    existingQuickQuote.bankLoanRate
      ? globalDRObject.rentabilityTotalReselling.calculateCumulativeIncomesWithLoan()
      : []
  let frozenQuickQuoteId = ''
  await prisma
    .$transaction(async (tx) => {
      if (
        !globalDRObject.inverterCharacteristics?.chosenInverterCombination ||
        !globalDRObject.panelCharacteristics?.chosenPanel
      )
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'No inverter/panel chosen',
        })
      if (existingQuickQuote.customer) {
        if (
          !globalDRObject.dataCharts.pieCharts?.proportionProductionConsumed ||
          !globalDRObject.dataCharts.pieCharts?.proportionConsumptionProduced
        ) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message:
              'No proportionProductionConsumed or proportionConsumptionProduced data available',
          })
        }
        const excessResellingRentability =
          globalDRObject.calculateExcessResellingRentabilityPaybackPeriod()
        const selfSubsistenceRentability =
          globalDRObject.calculateSelfSubsistenceRentabilityPaybackPeriod()
        const cumulativeIncomesNoLoanExcessReselling =
          globalDRObject.rentabilityExcessReselling
            ? globalDRObject.rentabilityExcessReselling.calculateCumulativeIncomesNoLoan()
            : []
        const cumulativeIncomesNoLoanSelfSubsistence =
          globalDRObject.rentabilitySelfSubsistence
            ? globalDRObject.rentabilitySelfSubsistence.calculateCumulativeIncomesNoLoan()
            : []
        const cumulativeIncomesWithLoanExcessReselling =
          existingQuickQuote.bankLoan &&
          existingQuickQuote.bankLoanDuration &&
          existingQuickQuote.bankLoanRate &&
          globalDRObject.rentabilityExcessReselling
            ? globalDRObject.rentabilityExcessReselling.calculateCumulativeIncomesWithLoan()
            : []
        const cumulativeIncomesWithLoanSelfSubsistence =
          existingQuickQuote.bankLoan &&
          existingQuickQuote.bankLoanDuration &&
          existingQuickQuote.bankLoanRate &&
          globalDRObject.rentabilitySelfSubsistence
            ? globalDRObject.rentabilitySelfSubsistence.calculateCumulativeIncomesWithLoan()
            : []

        const newFrozenQuickQuote = await tx.frozenQuickQuote.create({
          data: {
            organization: {
              connect: {
                id: existingQuickQuote.organizationId,
              },
            },
            creatorName:
              existingQuickQuote.creator.firstName +
              ' ' +
              existingQuickQuote.creator.lastName,
            customer: {
              connect: {
                usagePointId: existingQuickQuote.customer.usagePointId,
              },
            },
            manuallyEnteredUsagePointId:
              existingQuickQuote.customer.usagePointId,
            createdAt: existingQuickQuote.createdAt,
            structureLabel: globalDRObject.structureCalculator?.structure?.label
              ? globalDRObject.structureCalculator.structure.label
              : '',
            cableDistance: existingQuickQuote.cableDistance,
            quickQuoteName: existingQuickQuote.quickQuoteName,
            panelWantedCoefficientsQuality:
              existingQuickQuote.panelWantedCoefficientsQuality,
            panelWantedCoefficientsSavingMoney:
              existingQuickQuote.panelWantedCoefficientsSavingMoney,
            panelWantedCoefficientsPower:
              existingQuickQuote.panelWantedCoefficientsPower,
            isAutomaticChoiceForInverters:
              existingQuickQuote.isAutomaticChoiceForInverters,
            isAutomaticChoiceForPanels:
              existingQuickQuote.isAutomaticChoiceForPanels,
            inverterWantedCoefficientsQuality:
              existingQuickQuote.inverterWantedCoefficientsQuality,
            inverterWantedCoefficientsSavingMoney:
              existingQuickQuote.inverterWantedCoefficientsSavingMoney,
            totalPrice: globalDRObject.totalPrice,
            totalPower:
              globalDRObject.panelCharacteristics.chosenPanelData.totalPower,
            excessResellingRentabilityMonths:
              excessResellingRentability.months +
              excessResellingRentability.years * 12,
            totalResellingRentabilityMonths:
              totalResellingRentability.months +
              totalResellingRentability.years * 12,
            selfSubsistenceRentabilityMonths:
              selfSubsistenceRentability.months +
              selfSubsistenceRentability.years * 12,
            excessResellingStateSubsidies: excessResellingStateSubsidies,
            totalResellingStateSubsidies: totalResellingStateSubsidies,
            selfSubsistenceStateSubsidies: selfSubsistenceStateSubsidies,
            frozenSurfaces: {
              create: globalDRObject.panelCharacteristics.surfaces.map(
                (surface, indexSurface) => {
                  if (!globalDRObject.panelCharacteristics?.chosenPanel)
                    throw new TRPCError({
                      code: 'INTERNAL_SERVER_ERROR',
                      message: 'No panel chosen',
                    })
                  return {
                    surfaceOrientation: surface.orientation,
                    slope: surface.slope,
                    dimensionX: surface.dimension.X,
                    dimensionY: surface.dimension.Y,
                    layout:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface].layout,
                    totalPowerOnSurface:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .totalPowerOnSurface,
                    totalPriceOnSurface:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .totalPriceOnSurface,
                    pricePerWc:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface].pricePerWc,
                    weightPerSquaredMeter:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .weightPerSquaredMeter,
                    panelNumberOnSurface:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .panelCountOnSurface,
                    frozenObstacles: {
                      createMany: {
                        data: surface.obstacles,
                      },
                    },
                  }
                },
              ),
            },
            imageWithSolarPotential: existingQuickQuote.imageWithSolarPotential,
            inverterLabel:
              globalDRObject.inverterCharacteristics.chosenInverterCombination
                .label,
            isMicroInverter:
              globalDRObject.inverterCharacteristics.chosenInverterCombination
                .isMicroInverter,
            inverterModels:
              globalDRObject.inverterCharacteristics.chosenInverterCombination.listInverters.map(
                ({ model }) => model,
              ),
            numberOfInverterModels:
              globalDRObject.inverterCharacteristics.chosenInverterCombination.listInverters.map(
                ({ count }) => count,
              ),
            inverterTotalPrice:
              globalDRObject.inverterCharacteristics.chosenInverterCombination
                .totalPrice,

            batteryCapacityInkWh: globalDRObject.battery.capacityInkWh,
            batteryPrice: globalDRObject.battery.price,
            isVirtualBattery: globalDRObject.battery.isVirtual,
            batteryLevel: globalDRObject.dataCharts.areaCharts.batteryLevel
              ? globalDRObject.dataCharts.areaCharts.batteryLevel
                  .sort((a, b) => {
                    // Put all the date at the same year to display from january to december
                    const firstDate = setYear(new Date(a.date), 2022)
                    const secondDate = setYear(new Date(b.date), 2022)
                    return firstDate.getTime() - secondDate.getTime()
                  })
                  .map(({ level }) => level)
              : undefined,
            monthlyConsumptionProductionAverage: {
              createMany: {
                data: globalDRObject.dataCharts.areaCharts.consumptionProductionAverage.map(
                  ({
                    month,
                    consumption,
                    production,
                    firstWeekConsumption,
                  }) => {
                    return {
                      month,
                      averageConsumption: consumption,
                      averageProduction: production[0]
                        ? production
                        : [
                            0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                            0, 0, 0, 0, 0, 0, 0,
                          ],
                      day1: firstWeekConsumption[0],
                      day2: firstWeekConsumption[1],
                      day3: firstWeekConsumption[2],
                      day4: firstWeekConsumption[3],
                      day5: firstWeekConsumption[4],
                      day6: firstWeekConsumption[5],
                      day7: firstWeekConsumption[6],
                    }
                  },
                ),
              },
            },
            monthlyTotalConsumptionProduction: {
              createMany: {
                data: globalDRObject.dataCharts.barCharts.monthlyTotalConsumptionProduction.map(
                  ({ month, consumption, production }) => {
                    return {
                      month,
                      totalConsumption: consumption,
                      totalProduction: production,
                    }
                  },
                ),
              },
            },
            chosenPanelLabel:
              globalDRObject.panelCharacteristics.chosenPanelData.label,
            chosenPanelModel:
              globalDRObject.panelCharacteristics.chosenPanelData.model,
            isConsentGiven: existingQuickQuote.isConsentGiven,
            showExcessResellingRentability:
              existingQuickQuote.showExcessResellingRentability,
            showTotalResellingRentability:
              existingQuickQuote.showTotalResellingRentability,
            showSelfSubsistenceRentability:
              existingQuickQuote.showSelfSubsistenceRentability,
            bankLoan: existingQuickQuote.bankLoan,
            bankLoanDuration: existingQuickQuote.bankLoanDuration,
            bankLoanRate: existingQuickQuote.bankLoanRate,
            cumulativeIncomesNoLoanExcessReselling,
            cumulativeIncomesNoLoanSelfSubsistence,
            cumulativeIncomesNoLoanTotalReselling,
            cumulativeIncomesWithLoanExcessReselling,
            cumulativeIncomesWithLoanSelfSubsistence,
            cumulativeIncomesWithLoanTotalReselling,

            // If customer is linked, proportions are defined
            proportionConsumptionBought:
              globalDRObject.dataCharts.pieCharts?.proportionConsumptionBought,
            proportionConsumptionProduced:
              globalDRObject.dataCharts.pieCharts
                ?.proportionConsumptionProduced,
            proportionProductionConsumed:
              globalDRObject.dataCharts.pieCharts?.proportionProductionConsumed,
            proportionProductionLost:
              globalDRObject.dataCharts.pieCharts?.proportionProductionLost,
            cablePrice: priceDetails.cablePrice,
            fuseBoxPrice: priceDetails.fuseBoxPrice,
            laborPrice: priceDetails.laborPrice,
            otherPrice: priceDetails.otherPrice,
            pvArrayPrice: priceDetails.pvArrayPrice,
          },
        })
        frozenQuickQuoteId = newFrozenQuickQuote.id
      } else {
        const newFrozenQuickQuote = await tx.frozenQuickQuote.create({
          data: {
            organization: {
              connect: {
                id: existingQuickQuote.organizationId,
              },
            },
            creatorName:
              existingQuickQuote.creator.firstName +
              ' ' +
              existingQuickQuote.creator.lastName,
            manuallyEnteredUsagePointId: existingQuickQuote.usagePointId ?? '',
            createdAt: existingQuickQuote.createdAt,
            structureLabel: globalDRObject.structureCalculator?.structure?.label
              ? globalDRObject.structureCalculator.structure.label
              : '',
            cableDistance: existingQuickQuote.cableDistance,
            quickQuoteName: existingQuickQuote.quickQuoteName,
            panelWantedCoefficientsQuality:
              existingQuickQuote.panelWantedCoefficientsQuality,
            panelWantedCoefficientsSavingMoney:
              existingQuickQuote.panelWantedCoefficientsSavingMoney,
            panelWantedCoefficientsPower:
              existingQuickQuote.panelWantedCoefficientsPower,
            isAutomaticChoiceForInverters:
              existingQuickQuote.isAutomaticChoiceForInverters,
            isAutomaticChoiceForPanels:
              existingQuickQuote.isAutomaticChoiceForPanels,
            inverterWantedCoefficientsQuality:
              existingQuickQuote.inverterWantedCoefficientsQuality,
            inverterWantedCoefficientsSavingMoney:
              existingQuickQuote.inverterWantedCoefficientsSavingMoney,
            totalPrice: globalDRObject.totalPrice
              ? globalDRObject.totalPrice
              : 0,
            totalPower: globalDRObject.panelCharacteristics.chosenPanelData
              ?.totalPower
              ? globalDRObject.panelCharacteristics?.chosenPanelData.totalPower
              : 0,
            totalResellingRentabilityMonths:
              totalResellingRentability.months +
              totalResellingRentability.years * 12,
            totalResellingStateSubsidies,
            excessResellingStateSubsidies,
            selfSubsistenceStateSubsidies,
            frozenSurfaces: {
              create: globalDRObject.panelCharacteristics.surfaces.map(
                (surface, indexSurface) => {
                  if (!globalDRObject.panelCharacteristics?.chosenPanel)
                    throw new TRPCError({
                      code: 'INTERNAL_SERVER_ERROR',
                      message: 'No panel chosen',
                    })
                  return {
                    surfaceOrientation: surface.orientation,
                    slope: surface.slope,
                    dimensionX: surface.dimension.X,
                    dimensionY: surface.dimension.Y,
                    layout:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface].layout,
                    totalPowerOnSurface:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .totalPowerOnSurface,
                    totalPriceOnSurface:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .totalPriceOnSurface,
                    pricePerWc:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface].pricePerWc,
                    weightPerSquaredMeter:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .weightPerSquaredMeter,
                    panelNumberOnSurface:
                      globalDRObject.panelCharacteristics.chosenPanelData
                        .characteristicsPerSurface[indexSurface]
                        .panelCountOnSurface,
                    frozenObstacles: {
                      createMany: {
                        data: surface.obstacles,
                      },
                    },
                  }
                },
              ),
            },
            imageWithSolarPotential: existingQuickQuote.imageWithSolarPotential,
            inverterLabel:
              globalDRObject.inverterCharacteristics.chosenInverterCombination
                .label,
            isMicroInverter:
              globalDRObject.inverterCharacteristics.chosenInverterCombination
                .isMicroInverter,
            inverterModels:
              globalDRObject.inverterCharacteristics.chosenInverterCombination.listInverters.map(
                ({ model }) => model,
              ),
            numberOfInverterModels:
              globalDRObject.inverterCharacteristics.chosenInverterCombination.listInverters.map(
                ({ count }) => count,
              ),
            inverterTotalPrice:
              globalDRObject.inverterCharacteristics.chosenInverterCombination
                .totalPrice,
            batteryCapacityInkWh: globalDRObject.battery.capacityInkWh,
            batteryPrice: globalDRObject.battery.price,
            isVirtualBattery: globalDRObject.battery.isVirtual,
            batteryLevel: globalDRObject.dataCharts.areaCharts.batteryLevel
              ? globalDRObject.dataCharts.areaCharts.batteryLevel
                  .sort((a, b) => {
                    // Put all the date at the same year to display from january to december
                    const firstDate = setYear(new Date(a.date), 2022)
                    const secondDate = setYear(new Date(b.date), 2022)
                    return firstDate.getTime() - secondDate.getTime()
                  })
                  .map(({ level }) => level)
              : undefined,
            monthlyConsumptionProductionAverage: {
              createMany: {
                data: globalDRObject.dataCharts.areaCharts.consumptionProductionAverage.map(
                  ({
                    month,
                    consumption,
                    production,
                    firstWeekConsumption,
                  }) => {
                    return {
                      month,
                      averageConsumption: consumption,
                      averageProduction: production[0]
                        ? production
                        : [
                            0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                            0, 0, 0, 0, 0, 0, 0,
                          ],
                      day1: firstWeekConsumption[0],
                      day2: firstWeekConsumption[1],
                      day3: firstWeekConsumption[2],
                      day4: firstWeekConsumption[3],
                      day5: firstWeekConsumption[4],
                      day6: firstWeekConsumption[5],
                      day7: firstWeekConsumption[6],
                    }
                  },
                ),
              },
            },
            monthlyTotalConsumptionProduction: {
              createMany: {
                data: globalDRObject.dataCharts.barCharts.monthlyTotalConsumptionProduction.map(
                  ({ month, consumption, production }) => {
                    return {
                      month,
                      totalConsumption: consumption,
                      totalProduction: production,
                    }
                  },
                ),
              },
            },
            chosenPanelLabel:
              globalDRObject.panelCharacteristics.chosenPanelData.label,
            chosenPanelModel:
              globalDRObject.panelCharacteristics.chosenPanelData.model,
            isConsentGiven: existingQuickQuote.isConsentGiven,
            showExcessResellingRentability:
              existingQuickQuote.showExcessResellingRentability,
            showTotalResellingRentability:
              existingQuickQuote.showTotalResellingRentability,
            showSelfSubsistenceRentability:
              existingQuickQuote.showSelfSubsistenceRentability,
            bankLoan: existingQuickQuote.bankLoan,
            bankLoanDuration: existingQuickQuote.bankLoanDuration,
            bankLoanRate: existingQuickQuote.bankLoanRate,
            cumulativeIncomesNoLoanExcessReselling: [],
            cumulativeIncomesNoLoanSelfSubsistence: [],
            cumulativeIncomesNoLoanTotalReselling,
            cumulativeIncomesWithLoanExcessReselling: [],
            cumulativeIncomesWithLoanSelfSubsistence: [],
            cumulativeIncomesWithLoanTotalReselling,
            cablePrice: priceDetails.cablePrice,
            fuseBoxPrice: priceDetails.fuseBoxPrice,
            laborPrice: priceDetails.laborPrice,
            otherPrice: priceDetails.otherPrice,
            pvArrayPrice: priceDetails.pvArrayPrice,
          },
        })
        frozenQuickQuoteId = newFrozenQuickQuote.id
      }
      // We delete the made quick quote
      await tx.obstacle.deleteMany({
        where: {
          surface: {
            quickQuoteId: quickQuoteId,
          },
        },
      })
      await tx.surface.deleteMany({
        where: {
          quickQuoteId: quickQuoteId,
        },
      })
      await tx.chosenInverter.deleteMany({
        where: {
          quickQuoteId: quickQuoteId,
        },
      })
      await tx.quickQuote.delete({
        where: { id: quickQuoteId },
      })
    })

    .catch((error) => {
      console.error(error)
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: error.message,
      })
    })
  return frozenQuickQuoteId
}
