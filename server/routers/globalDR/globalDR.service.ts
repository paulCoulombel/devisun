import { prisma } from '@/lib/prisma'
import { GlobalDR } from '@/objects/GlobalDR'
import {
  ChartsCalculationResults,
  FinalPageCalculationResults,
  HourlyConsumption,
  HourlyProduction,
  IndividualElectricityPriceInDB,
  Month,
} from '@/objects/type'
import { Tuple } from '@/type-helpers'
import { Role } from '@prisma/client'
import { TRPCError } from '@trpc/server'
import { gunzipSync } from 'zlib'
import { z } from 'zod'
import { globalDRBuildSchema } from './globalDR.schema'

export const deleteFrozenQuickQuote = async ({
  quickQuoteId,
  organizationId,
}: {
  quickQuoteId: string
  organizationId: string
}) => {
  // Only super users can delete frozen quick quotes
  const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
    where: { id: quickQuoteId, organizationId },
    select: { organizationId: true },
  })
  if (!frozenQuickQuote)
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Frozen quick quote not found',
    })

  // We delete the frozen quick quote
  await prisma.$transaction(async (tx) => {
    await tx.frozenMonthlyTotalConsumptionProduction.deleteMany({
      where: {
        frozenQuickQuoteId: quickQuoteId,
      },
    })
    await tx.frozenConsumptionProductionAverage.deleteMany({
      where: {
        frozenQuickQuoteId: quickQuoteId,
      },
    })
    await tx.frozenObstacle.deleteMany({
      where: {
        frozenSurface: {
          frozenQuickQuoteId: quickQuoteId,
        },
      },
    })
    await tx.frozenSurface.deleteMany({
      where: {
        frozenQuickQuoteId: quickQuoteId,
      },
    })
    await tx.frozenQuickQuote.delete({
      where: { id: quickQuoteId },
    })
  })
}

export const deleteQuickQuote = async ({
  quickQuoteId,
  organizationId,
}: {
  quickQuoteId: string
  organizationId: string
}) => {
  const quickQuote = await prisma.quickQuote.findUnique({
    where: { id: quickQuoteId, organizationId },
    select: { organizationId: true },
  })

  if (!quickQuote)
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Quick quote not found',
    })

  // We delete the made quick quote
  await prisma.$transaction(async (tx) => {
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
}

export const getCalculationsResult = async (
  quickQuoteId: string,
  organizationId: string,
): Promise<{
  calculations: FinalPageCalculationResults
  customer?: {
    customerName: string
    customerAddress: string
    individualElectricityPrice: IndividualElectricityPriceInDB
  }
  charts: ChartsCalculationResults
  quickQuoteInformation: {
    quickQuoteName: string
    structureId: string
    isConsentGiven: boolean
    showExcessResellingRentability: boolean
    showTotalResellingRentability: boolean
    showSelfSubsistenceRentability: boolean
    imageWithSolarPotential?: string
  }
}> => {
  const existingQuickQuote = await prisma.quickQuote.findUnique({
    where: {
      id: quickQuoteId,
      organizationId,
    },
    select: {
      chosenPanelId: true,
      isConsentGiven: true,
      chosenInvertersInDatabase: {
        select: {
          inverter: {
            select: {
              id: true,
            },
          },
          count: true,
        },
      },
      structureId: true,
      cableDistance: true,
      drivingDistanceKilometers: true,
      drivingTimeMinutes: true,
      installationLatitude: true,
      installationLongitude: true,
      panelWantedCoefficientsPower: true,
      panelWantedCoefficientsQuality: true,
      panelWantedCoefficientsSavingMoney: true,
      chosenPanelCountPerSurface: true,
      chosenPanelOrientationPerSurface: true,
      inverterWantedCoefficientsQuality: true,
      inverterWantedCoefficientsSavingMoney: true,
      isAutomaticChoiceForInverters: true,
      isAutomaticChoiceForPanels: true,
      batteryCapacityInkWh: true,
      batteryPrice: true,
      isVirtualBattery: true,
      powerLimit: true,
      priceLimit: true,
      installationPowerForPvgisProduction: true,
      hourlyProduction: true,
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
      customer: {
        select: {
          city: true,
          streetAddress: true,
          lastName: true,
          firstName: true,
          hourlyConsumption: true,
          individualElectricityPrice: true,
        },
      },
      quickQuoteName: true,
      bankLoan: true,
      bankLoanDuration: true,
      bankLoanRate: true,
      showExcessResellingRentability: true,
      showTotalResellingRentability: true,
      showSelfSubsistenceRentability: true,
    },
  })
  if (!existingQuickQuote)
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Quick quote not found',
    })
  const allDataToMakeGlobalDR: z.infer<typeof globalDRBuildSchema> = {
    ...existingQuickQuote,
    drivingDistanceInKm: existingQuickQuote.drivingDistanceKilometers,
    drivingTimeInMinutes: existingQuickQuote.drivingTimeMinutes,
    quickQuoteId,
    individualElectricityPrice: existingQuickQuote.customer
      ?.individualElectricityPrice
      ? existingQuickQuote.customer?.individualElectricityPrice
      : undefined,
    priceLimit: existingQuickQuote.priceLimit ?? undefined,
    surfaces: existingQuickQuote.surfaces.map((surface) => ({
      orientation: surface.orientation,
      slope: surface.slope,
      dimension: {
        X: surface.dimensionX,
        Y: surface.dimensionY,
      },
      obstacles: surface.obstacles,
    })) as any,
    battery: {
      capacityInkWh: existingQuickQuote.batteryCapacityInkWh,
      price: existingQuickQuote.batteryPrice,
      isVirtual: existingQuickQuote.isVirtualBattery,
    },
    chosenInverter: existingQuickQuote.isAutomaticChoiceForInverters
      ? {
          automaticChoice: true,
          wantedCoefficients: {
            savingMoney:
              existingQuickQuote.inverterWantedCoefficientsSavingMoney,
            quality: existingQuickQuote.inverterWantedCoefficientsQuality,
          },
        }
      : {
          automaticChoice: false,
          invertersCombination:
            existingQuickQuote.chosenInvertersInDatabase.map((inverter) => {
              return {
                count: inverter.count,
                inverterId: inverter.inverter.id,
              }
            }),
          wantedCoefficients: {
            savingMoney:
              existingQuickQuote.inverterWantedCoefficientsSavingMoney,
            quality: existingQuickQuote.inverterWantedCoefficientsQuality,
          },
        },
    chosenPanel: existingQuickQuote.isAutomaticChoiceForPanels
      ? {
          automaticChoice: true,
          wantedCoefficients: {
            savingMoney: existingQuickQuote.panelWantedCoefficientsSavingMoney,
            power: existingQuickQuote.panelWantedCoefficientsPower,
            quality: existingQuickQuote.panelWantedCoefficientsQuality,
          },
        }
      : {
          automaticChoice: false,
          panelId: existingQuickQuote.chosenPanelId ?? '',
          wantedCoefficients: {
            savingMoney: existingQuickQuote.panelWantedCoefficientsSavingMoney,
            power: existingQuickQuote.panelWantedCoefficientsPower,
            quality: existingQuickQuote.panelWantedCoefficientsQuality,
          },
          characteristicsPerSurface:
            existingQuickQuote.chosenPanelCountPerSurface.map(
              (count, index) => ({
                count,
                orientation: existingQuickQuote
                  .chosenPanelOrientationPerSurface[index] as
                  | 'PORTRAIT'
                  | 'LANDSCAPE',
              }),
            ),
        },
    hourlyProduction: existingQuickQuote.hourlyProduction
      ? JSON.parse(
          gunzipSync(existingQuickQuote.hourlyProduction).toString('utf8'),
        ).map(({ date, production }: { date: string; production: number }) => ({
          date: new Date(date),
          production,
        }))
      : undefined,
    hourlyConsumption:
      existingQuickQuote.isConsentGiven &&
      existingQuickQuote.customer?.hourlyConsumption
        ? JSON.parse(
            gunzipSync(existingQuickQuote.customer.hourlyConsumption).toString(
              'utf8',
            ),
          ).map(
            ({ date, consumption }: { date: string; consumption: number }) => ({
              date: new Date(date),
              consumption,
            }),
          )
        : undefined,
    needPvgisApiCall: false,
    organizationId,
    bankLoan:
      !existingQuickQuote.bankLoan ||
      !existingQuickQuote.bankLoanRate ||
      !existingQuickQuote.bankLoanDuration
        ? undefined
        : {
            amount: existingQuickQuote.bankLoan,
            rate: existingQuickQuote.bankLoanRate,
            duration: existingQuickQuote.bankLoanDuration,
          },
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

  return {
    quickQuoteInformation: {
      quickQuoteName: existingQuickQuote.quickQuoteName,
      structureId: existingQuickQuote.structureId,
      isConsentGiven: existingQuickQuote.isConsentGiven,
      showExcessResellingRentability:
        existingQuickQuote.showExcessResellingRentability,
      showTotalResellingRentability:
        existingQuickQuote.showTotalResellingRentability,
      showSelfSubsistenceRentability:
        existingQuickQuote.showSelfSubsistenceRentability,
      imageWithSolarPotential:
        existingQuickQuote.imageWithSolarPotential ?? undefined,
    },
    customer:
      existingQuickQuote.isConsentGiven &&
      existingQuickQuote.customer &&
      existingQuickQuote.customer.individualElectricityPrice
        ? {
            customerName: existingQuickQuote.customer.firstName
              ? existingQuickQuote.customer.lastName +
                ' ' +
                existingQuickQuote.customer.firstName
              : existingQuickQuote.customer.lastName,
            customerAddress: existingQuickQuote.customer
              ? existingQuickQuote.customer.streetAddress +
                ' ' +
                existingQuickQuote.customer.city
              : '',
            individualElectricityPrice:
              existingQuickQuote.customer.individualElectricityPrice,
          }
        : undefined,
    calculations: await globalDRObject.getFinalPageInformation(),
    charts: globalDRObject.getChartsInformation(),
  }
}

export const getFrozenCalculationsResult = async (
  quickQuoteId: string,
  organizationId: string,
): Promise<
  | {
      calculations: FinalPageCalculationResults
      customer?: {
        customerName: string
        customerAddress: string
        individualElectricityPrice: IndividualElectricityPriceInDB
      }
      charts: ChartsCalculationResults
      quickQuoteInformation: {
        quickQuoteName: string
        isConsentGiven: boolean
        showExcessResellingRentability: boolean
        showTotalResellingRentability: boolean
        showSelfSubsistenceRentability: boolean
        imageWithSolarPotential?: string
      }
    }
  | undefined
> => {
  const frozenQuickQuote = await prisma.frozenQuickQuote.findUnique({
    where: {
      id: quickQuoteId,
      organizationId,
    },
    select: {
      totalPrice: true,
      totalPower: true,
      excessResellingRentabilityMonths: true,
      totalResellingRentabilityMonths: true,
      selfSubsistenceRentabilityMonths: true,
      selfSubsistenceStateSubsidies: true,
      excessResellingStateSubsidies: true,
      totalResellingStateSubsidies: true,
      structureLabel: true,
      cableDistance: true,
      isAutomaticChoiceForInverters: true,
      isAutomaticChoiceForPanels: true,
      inverterWantedCoefficientsQuality: true,
      inverterWantedCoefficientsSavingMoney: true,
      panelWantedCoefficientsPower: true,
      panelWantedCoefficientsQuality: true,
      panelWantedCoefficientsSavingMoney: true,
      inverterLabel: true,
      inverterModels: true,
      inverterTotalPrice: true,
      isMicroInverter: true,
      numberOfInverterModels: true,
      isConsentGiven: true,
      chosenPanelLabel: true,
      chosenPanelModel: true,
      frozenSurfaces: {
        select: {
          surfaceOrientation: true,
          slope: true,
          dimensionX: true,
          dimensionY: true,
          layout: true,
          totalPowerOnSurface: true,
          totalPriceOnSurface: true,
          pricePerWc: true,
          weightPerSquaredMeter: true,
          panelNumberOnSurface: true,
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
      imageWithSolarPotential: true,
      batteryLevel: true,
      batteryCapacityInkWh: true,
      isVirtualBattery: true,
      batteryPrice: true,
      monthlyConsumptionProductionAverage: true,
      monthlyTotalConsumptionProduction: true,
      proportionProductionConsumed: true,
      proportionConsumptionBought: true,
      proportionConsumptionProduced: true,
      proportionProductionLost: true,
      customer: {
        select: {
          city: true,
          streetAddress: true,
          lastName: true,
          firstName: true,
          individualElectricityPrice: true,
        },
      },
      showExcessResellingRentability: true,
      showTotalResellingRentability: true,
      showSelfSubsistenceRentability: true,
      bankLoan: true,
      bankLoanDuration: true,
      bankLoanRate: true,
      cumulativeIncomesNoLoanTotalReselling: true,
      cumulativeIncomesWithLoanTotalReselling: true,
      cumulativeIncomesNoLoanExcessReselling: true,
      cumulativeIncomesWithLoanExcessReselling: true,
      cumulativeIncomesNoLoanSelfSubsistence: true,
      cumulativeIncomesWithLoanSelfSubsistence: true,
      quickQuoteName: true,
      otherPrice: true,
      laborPrice: true,
      cablePrice: true,
      fuseBoxPrice: true,
      pvArrayPrice: true,
    },
  })
  if (!frozenQuickQuote)
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Frozen quick quote not found',
    })
  const individualElectricityPrice = frozenQuickQuote.customer
    ?.individualElectricityPrice
    ? frozenQuickQuote.customer.individualElectricityPrice
    : undefined

  // We build the object return by the getFinalPageInformation() from the frozen
  // quick quote.
  // Some information are missing in the frozen quick quote but we don't need
  // them in the final page so we add them manually with default values
  return {
    calculations: {
      battery: {
        capacityInkWh: frozenQuickQuote.batteryCapacityInkWh,
        price: frozenQuickQuote.batteryPrice,
        isVirtual: frozenQuickQuote.isVirtualBattery,
      },
      chosenInverter: frozenQuickQuote.isAutomaticChoiceForInverters
        ? {
            automaticChoice: true,
            wantedCoefficients: {
              savingMoney:
                frozenQuickQuote.inverterWantedCoefficientsSavingMoney,
              quality: frozenQuickQuote.inverterWantedCoefficientsQuality,
            },
          }
        : {
            automaticChoice: false,
            invertersCombination: frozenQuickQuote.inverterModels.map(
              (model, index) => ({
                count: frozenQuickQuote.numberOfInverterModels[index],
                inverterId: '',
              }),
            ),
            wantedCoefficients: {
              savingMoney:
                frozenQuickQuote.inverterWantedCoefficientsSavingMoney,
              quality: frozenQuickQuote.inverterWantedCoefficientsQuality,
            },
          },
      chosenPanel: frozenQuickQuote.isAutomaticChoiceForPanels
        ? {
            automaticChoice: true,
            wantedCoefficients: {
              savingMoney: frozenQuickQuote.panelWantedCoefficientsSavingMoney,
              power: frozenQuickQuote.panelWantedCoefficientsPower,
              quality: frozenQuickQuote.panelWantedCoefficientsQuality,
            },
          }
        : {
            automaticChoice: false,
            characteristicsPerSurface: frozenQuickQuote.frozenSurfaces.map(
              (surface) => ({
                count: surface.panelNumberOnSurface,
                orientation: surface.layout as 'LANDSCAPE' | 'PORTRAIT',
              }),
            ),
            panelId: '',
            wantedCoefficients: {
              savingMoney: frozenQuickQuote.panelWantedCoefficientsSavingMoney,
              power: frozenQuickQuote.panelWantedCoefficientsPower,
              quality: frozenQuickQuote.panelWantedCoefficientsQuality,
            },
          },
      powerLimit: 0, //not useful for frozenQQ
      totalPower: frozenQuickQuote.totalPower,
      totalPrice: frozenQuickQuote.totalPrice,
      excessReselling: frozenQuickQuote.excessResellingRentabilityMonths
        ? {
            rentability: {
              months: frozenQuickQuote.excessResellingRentabilityMonths % 12,
              years: Math.floor(
                frozenQuickQuote.excessResellingRentabilityMonths / 12,
              ),
            },
            stateSubsidies: frozenQuickQuote.excessResellingStateSubsidies,
            cumulativeIncomesNoLoan:
              frozenQuickQuote.cumulativeIncomesNoLoanExcessReselling as Tuple<
                240,
                number
              >,
            cumulativeIncomesWithLoan:
              frozenQuickQuote.cumulativeIncomesWithLoanExcessReselling
                .length === 240
                ? (frozenQuickQuote.cumulativeIncomesWithLoanExcessReselling as Tuple<
                    240,
                    number
                  >)
                : undefined,
          }
        : { stateSubsidies: frozenQuickQuote.excessResellingStateSubsidies },
      totalReselling: {
        rentability: {
          months: frozenQuickQuote.totalResellingRentabilityMonths % 12,
          years: Math.floor(
            frozenQuickQuote.totalResellingRentabilityMonths / 12,
          ),
        },
        stateSubsidies: frozenQuickQuote.totalResellingStateSubsidies,
        cumulativeIncomesNoLoan:
          frozenQuickQuote.cumulativeIncomesNoLoanTotalReselling as Tuple<
            240,
            number
          >,
        cumulativeIncomesWithLoan:
          frozenQuickQuote.cumulativeIncomesWithLoanTotalReselling.length ===
          240
            ? (frozenQuickQuote.cumulativeIncomesWithLoanTotalReselling as Tuple<
                240,
                number
              >)
            : undefined,
      },
      selfSubsistence: frozenQuickQuote.selfSubsistenceRentabilityMonths
        ? {
            rentability: {
              months: frozenQuickQuote.selfSubsistenceRentabilityMonths % 12,
              years: Math.floor(
                frozenQuickQuote.selfSubsistenceRentabilityMonths / 12,
              ),
            },
            stateSubsidies: frozenQuickQuote.selfSubsistenceStateSubsidies,
            cumulativeIncomesNoLoan:
              frozenQuickQuote.cumulativeIncomesNoLoanSelfSubsistence as Tuple<
                240,
                number
              >,
            cumulativeIncomesWithLoan:
              frozenQuickQuote.cumulativeIncomesWithLoanSelfSubsistence
                .length === 240
                ? (frozenQuickQuote.cumulativeIncomesWithLoanSelfSubsistence as Tuple<
                    240,
                    number
                  >)
                : undefined,
          }
        : { stateSubsidies: frozenQuickQuote.selfSubsistenceStateSubsidies },
      surfacesCount: frozenQuickQuote.frozenSurfaces.length,
      inverters: [
        {
          label: frozenQuickQuote.inverterLabel,
          isMicroInverter: frozenQuickQuote.isMicroInverter,
          listInverters: frozenQuickQuote.inverterModels.map(
            (model, index) => ({
              model,
              count: frozenQuickQuote.numberOfInverterModels[index],
            }),
          ),
          totalPrice: frozenQuickQuote.inverterTotalPrice,
          mark: 0,
          isChosen: true,
        },
      ],
      infoSurfaces: frozenQuickQuote.frozenSurfaces.map((surface) => ({
        dimension: {
          X: surface.dimensionX,
          Y: surface.dimensionY,
        },
        orientation: surface.surfaceOrientation,
        slope: surface.slope,
        obstacles: surface.frozenObstacles.map((obstacle) => ({
          offSetX: obstacle.offSetX,
          offSetY: obstacle.offSetY,
          width: obstacle.width,
          height: obstacle.height,
        })),
      })),
      panels: [
        {
          characteristicsPerSurface: frozenQuickQuote.frozenSurfaces.map(
            (surface) => ({
              panelCountOnSurface: surface.panelNumberOnSurface,
              totalPowerOnSurface: surface.totalPowerOnSurface,
              totalPriceOnSurface: surface.totalPriceOnSurface,
              pricePerWc: surface.pricePerWc,
              layout: surface.layout,
              weightPerSquaredMeter: surface.weightPerSquaredMeter,
              slope: 0,
              surfaceOrientation: surface.surfaceOrientation,
            }),
          ),
          model: frozenQuickQuote.chosenPanelModel,
          label: frozenQuickQuote.chosenPanelLabel,
          totalPower: 0,
          totalPrice: 0,
          totalCount: 0,
          productionGuarantee: 0,
          mark: 0,
          materialGuarantee: 0,
          id: '',
          current: 0,
          isChosen: true,
        },
      ],
      structureLabel: frozenQuickQuote.structureLabel,
      distanceCableAC: frozenQuickQuote.cableDistance,
      cablePrice: frozenQuickQuote.cablePrice,
      fuseBoxPrice: frozenQuickQuote.fuseBoxPrice,
      inverterPrice: frozenQuickQuote.inverterTotalPrice,
      laborPrice: frozenQuickQuote.laborPrice,
      otherPrice: frozenQuickQuote.otherPrice,
      pvArrayPrice: frozenQuickQuote.pvArrayPrice,
      bankLoan:
        frozenQuickQuote.bankLoan &&
        frozenQuickQuote.bankLoanDuration &&
        frozenQuickQuote.bankLoanRate
          ? {
              amount: frozenQuickQuote.bankLoan,
              duration: frozenQuickQuote.bankLoanDuration,
              rate: frozenQuickQuote.bankLoanRate,
            }
          : undefined,
    },
    customer:
      individualElectricityPrice && frozenQuickQuote.isConsentGiven
        ? {
            individualElectricityPrice,
            customerName: frozenQuickQuote.customer?.lastName
              ? frozenQuickQuote.customer?.lastName
              : '' +
                (frozenQuickQuote.customer?.firstName
                  ? ' ' + frozenQuickQuote.customer.firstName
                  : ''),
            customerAddress: frozenQuickQuote.customer
              ? frozenQuickQuote.customer.streetAddress +
                ' ' +
                frozenQuickQuote.customer.city
              : '',
          }
        : undefined,
    charts: {
      isIndividualPriceDefined: !!individualElectricityPrice?.price,
      consumptionProductionAverage:
        frozenQuickQuote.monthlyConsumptionProductionAverage.map(
          ({
            month,
            day1,
            day2,
            day3,
            day4,
            day5,
            day6,
            day7,
            averageConsumption,
            averageProduction,
          }) => {
            return {
              month: month as Month,
              firstWeekConsumption: [day1, day2, day3, day4, day5, day6, day7],
              consumption: averageConsumption,
              production: averageProduction,
            }
          },
        ),
      monthlyTotalConsumptionProduction:
        frozenQuickQuote.monthlyTotalConsumptionProduction.map(
          ({ month, totalConsumption, totalProduction }) => {
            return {
              month: month as Month,
              production: totalProduction,
              consumption: totalConsumption,
            }
          },
        ),
      proportionConsumptionBought:
        individualElectricityPrice?.price &&
        frozenQuickQuote.proportionConsumptionBought
          ? frozenQuickQuote.proportionConsumptionBought
          : undefined,
      proportionConsumptionProduced:
        individualElectricityPrice?.price &&
        frozenQuickQuote.proportionConsumptionProduced
          ? frozenQuickQuote.proportionConsumptionProduced
          : undefined,
      proportionProductionConsumed:
        individualElectricityPrice?.price &&
        frozenQuickQuote.proportionProductionConsumed
          ? frozenQuickQuote.proportionProductionConsumed
          : undefined,
      proportionProductionLost:
        individualElectricityPrice?.price &&
        frozenQuickQuote.proportionProductionLost
          ? frozenQuickQuote.proportionProductionLost
          : undefined,
      batteryLevel: frozenQuickQuote.batteryLevel
        ? frozenQuickQuote.batteryLevel.map((level, index) => {
            return {
              date: new Date(2025, Math.floor(index / 12), (index % 12) + 1),
              level,
            }
          })
        : undefined,
      batteryCapacityInkWh: frozenQuickQuote.batteryCapacityInkWh,
    },
    quickQuoteInformation: {
      quickQuoteName: frozenQuickQuote.quickQuoteName,
      isConsentGiven: frozenQuickQuote.isConsentGiven,
      showExcessResellingRentability:
        frozenQuickQuote.showExcessResellingRentability,
      showTotalResellingRentability:
        frozenQuickQuote.showTotalResellingRentability,
      showSelfSubsistenceRentability:
        frozenQuickQuote.showSelfSubsistenceRentability,
      imageWithSolarPotential:
        frozenQuickQuote.imageWithSolarPotential ?? undefined,
    },
  }
}

export const isAuthorized = (userRole: Role, roleMinimum: Role) => {
  const rolesLevels = {
    [Role.USER]: 1,
    [Role.SUPERUSER]: 2,
    [Role.ADMIN]: 3,
  }
  return rolesLevels[userRole] >= rolesLevels[roleMinimum]
}
