import { getDrivingDurationAndDistance } from '@/API/google/drivingAndDuration'
import { prisma } from '@/lib/prisma'
import { GlobalDR } from '@/objects/GlobalDR'
import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import { gunzipSync, gzipSync } from 'zlib'
import { createGlobalDRInputType } from '../globalDR.schema'

export const createGlobalDRHandler = async ({
  input: {
    quickQuoteName,
    usagePointId,
    installationLatitude,
    installationLongitude,
    surfaces,
    cableDistance,
    structureId,
    wantedCoefficients,
    individualElectricityPrice,
    imageWithSolarPotential,
  },
  ctx,
}: {
  input: createGlobalDRInputType
  ctx: ProtectedProcedureContext
}) => {
  const { organizationId, id: userId } = ctx.user
  const organizationData = await prisma.organization.findUnique({
    where: {
      id: organizationId,
    },
    select: {
      maxAuthorizedPower: true,
      latitudeWorkshop: true,
      longitudeWorkshop: true,
    },
  })
  if (!organizationData) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'No power limit found',
    })
  }
  const { drivingDistanceInKm, drivingTimeInMinutes } =
    await getDrivingDurationAndDistance(
      { latitude: installationLatitude, longitude: installationLongitude },
      {
        latitude: organizationData.latitudeWorkshop,
        longitude: organizationData.longitudeWorkshop,
      },
    )
  const customer = await prisma.guest.findUnique({
    where: {
      usagePointId: usagePointId.toString(),
    },
    select: {
      dataConnectConsents: {
        select: {
          organizationId: true,
          isActive: true,
        },
      },
      hourlyConsumption: true,
      usagePointId: true,
    },
  })
  const isConsentGiven =
    customer !== null &&
    !!customer.dataConnectConsents.find(
      (consent) =>
        consent.organizationId == organizationId && consent.isActive == true,
    )
  const globalDR = await GlobalDR.build({
    installationLongitude,
    installationLatitude,
    battery: {
      capacityInkWh: 0,
      price: 0,
      isVirtual: true,
    },
    organizationId,
    surfaces,
    cableDistance,
    structureId,
    drivingDistanceInKm,
    drivingTimeInMinutes,
    isConsentGiven,
    isFittingPriceLimit: false,
    hourlyConsumption:
      isConsentGiven && customer?.hourlyConsumption
        ? JSON.parse(
            gunzipSync(customer.hourlyConsumption).toString('utf8'),
          ).map(
            ({ date, consumption }: { date: string; consumption: number }) => ({
              date: new Date(date),
              consumption,
            }),
          )
        : undefined,
    needPvgisApiCall: true,
    installationPowerForPvgisProduction: 0,
    powerLimit: organizationData.maxAuthorizedPower,
    individualElectricityPrice,
    chosenInverter: {
      automaticChoice: true,
      wantedCoefficients,
    },
    chosenPanel: {
      automaticChoice: true,
      wantedCoefficients,
    },
  }).catch((buildError) => {
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: buildError.message,
    })
  })
  if (!globalDR.consumptionProduction) {
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Error while generating consumption production',
    })
  }
  const hourlyProductionJson = JSON.stringify(
    globalDR.consumptionProduction.map(({ date, production }) => ({
      date,
      production,
    })),
  )
  const hourlyProductionBuffer = gzipSync(hourlyProductionJson)
  const hourlyProductionCompress = new Uint8Array(hourlyProductionBuffer)
  const quickQuoteId = await prisma.$transaction(
    async (tx) => {
      if (isConsentGiven) {
        await tx.guest.update({
          where: {
            usagePointId: usagePointId.toString(),
          },
          data: {
            individualElectricityPrice,
          },
        })
      }
      const quickQuote = await prisma.quickQuote.create({
        data: {
          organization: {
            connect: {
              id: organizationId,
            },
          },
          creator: {
            connect: {
              id: userId,
            },
          },
          structure: {
            connect: {
              id: structureId,
            },
          },
          ...(customer
            ? {
                customer: {
                  connect: {
                    usagePointId: customer.usagePointId,
                  },
                },
              }
            : {}),
          quickQuoteName,
          manuallyEnteredUsagePointId: usagePointId.toString(),
          cableDistance,
          drivingDistanceKilometers: drivingDistanceInKm,
          drivingTimeMinutes: drivingTimeInMinutes,
          installationLatitude,
          installationLongitude,
          isAutomaticChoiceForPanels: true,
          panelWantedCoefficientsQuality: wantedCoefficients.quality,
          panelWantedCoefficientsSavingMoney: wantedCoefficients.savingMoney,
          panelWantedCoefficientsPower: wantedCoefficients.power,
          isAutomaticChoiceForInverters: true,
          inverterWantedCoefficientsQuality:
            wantedCoefficients.quality /
            (wantedCoefficients.quality + wantedCoefficients.savingMoney),
          inverterWantedCoefficientsSavingMoney:
            wantedCoefficients.savingMoney /
            (wantedCoefficients.quality + wantedCoefficients.savingMoney),
          batteryCapacityInkWh:
            globalDR.dataCharts.areaCharts.batteryCapacityInkWh,
          batteryPrice: globalDR.battery.price,
          isVirtualBattery: globalDR.battery.isVirtual,
          surfaces: {
            create: surfaces.map((surface) => ({
              orientation: surface.orientation,
              slope: surface.slope,
              dimensionX: surface.dimension.X,
              dimensionY: surface.dimension.Y,
              obstacles:
                surface.obstacles.length > 0
                  ? {
                      create: surface.obstacles,
                    }
                  : undefined,
            })),
          },
          powerLimit: globalDR.powerLimit,
          installationPowerForPvgisProduction:
            globalDR.panelCharacteristics.chosenPanelData.totalPower,
          hourlyProduction: hourlyProductionCompress,
          isConsentGiven,
          showExcessResellingRentability: true,
          showSelfSubsistenceRentability: true,
          showTotalResellingRentability: true,
          imageWithSolarPotential: imageWithSolarPotential ?? null,
          totalPrice: globalDR.totalPrice,
        },
      })
      return quickQuote.id
    },
    {
      maxWait: 10_000,
      timeout: 30_000,
    },
  )
  return quickQuoteId
}
