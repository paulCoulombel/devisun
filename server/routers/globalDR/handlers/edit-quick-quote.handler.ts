import { prisma } from '@/lib/prisma'
import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import {
  EditQuickQuoteInput,
  individualElectricityPriceInDBSchema,
} from '../globalDR.schema'

export async function editQuickQuoteHandler({
  input: {
    powerLimit,
    priceLimit,
    quickQuoteId,
    acCableDistance,
    structureId,
    battery,
    bankLoan,
    showSelfSubsistenceRentability,
    showExcessResellingRentability,
    showTotalResellingRentability,
    individualElectricityPrice,
    chosenInverter,
    chosenPanel,
  },
  ctx,
}: {
  input: EditQuickQuoteInput
  ctx: ProtectedProcedureContext
}) {
  const quickQuote = await prisma.quickQuote.findUnique({
    where: {
      id: quickQuoteId,
      organizationId: ctx.user.organizationId,
    },
  })
  if (!quickQuote) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: `Not found or access denied`,
    })
  }
  const structureIdExist = await prisma.structure.findUnique({
    // Do we need it? Prisma will do it again when we update the quick quote
    where: {
      organizationId: ctx.user.organizationId,
      id: structureId,
    },
  })
  if (!structureIdExist) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: `Not found or access denied`,
    })
  }
  if (!powerLimit) {
    const maxAuthorizedPower = await prisma.organization.findUnique({
      where: {
        id: ctx.user.organizationId,
      },
      select: {
        maxAuthorizedPower: true,
      },
    })
    if (!maxAuthorizedPower) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'No power limit found',
      })
    }
    powerLimit = maxAuthorizedPower.maxAuthorizedPower
  }
  await prisma.$transaction(async (tx) => {
    if (!chosenInverter.automaticChoice) {
      await tx.chosenInverter.deleteMany({
        where: { quickQuoteId },
      })
      await tx.chosenInverter.createMany({
        data: chosenInverter.invertersCombination.map(
          ({ inverterId, count }) => ({
            inverterId,
            count,
            quickQuoteId,
          }),
        ),
      })
    }
    const updatedQuickQuote = await tx.quickQuote.update({
      where: {
        id: quickQuoteId,
      },
      data: {
        powerLimit,
        priceLimit: priceLimit ?? null,
        cableDistance: acCableDistance,
        structureId,
        batteryCapacityInkWh: battery.capacityInkWh,
        isVirtualBattery: battery.isVirtual,
        batteryPrice: battery.price,
        bankLoan: bankLoan?.amount ?? null,
        bankLoanDuration: bankLoan?.duration ?? null,
        bankLoanRate: bankLoan?.rate ?? null,
        showExcessResellingRentability,
        showTotalResellingRentability,
        showSelfSubsistenceRentability,
        isAutomaticChoiceForPanels: chosenPanel.automaticChoice,
        panelWantedCoefficientsPower: chosenPanel.wantedCoefficients.power,
        panelWantedCoefficientsQuality: chosenPanel.wantedCoefficients.quality,
        panelWantedCoefficientsSavingMoney:
          chosenPanel.wantedCoefficients.savingMoney,
        chosenPanelId: !chosenPanel.automaticChoice
          ? chosenPanel.panelId
          : null,
        chosenPanelCountPerSurface: !chosenPanel.automaticChoice
          ? chosenPanel.characteristicsPerSurface.map(({ count }) => count)
          : [],
        chosenPanelOrientationPerSurface: !chosenPanel.automaticChoice
          ? chosenPanel.characteristicsPerSurface.map(
              ({ orientation }) => orientation,
            )
          : [],

        isAutomaticChoiceForInverters: chosenInverter.automaticChoice,
        inverterWantedCoefficientsQuality:
          chosenInverter.wantedCoefficients.quality,
        inverterWantedCoefficientsSavingMoney:
          chosenInverter.wantedCoefficients.savingMoney,
      },
    })
    if (!updatedQuickQuote.usagePointId) {
      return
    }
    const guest = await tx.guest.findUnique({
      where: {
        usagePointId: updatedQuickQuote.usagePointId,
      },
      select: {
        individualElectricityPrice: true,
      },
    })
    if (!guest || !guest.individualElectricityPrice) {
      // it will never happen: guest link = guest with information
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Guest not found',
      })
    }

    const oldIndividualElectricityPrice = guest.individualElectricityPrice
    const validateOldIndividualElectricityPrice =
      individualElectricityPriceInDBSchema.safeParse(
        oldIndividualElectricityPrice,
      )
    const validateNewIndividualElectricityPrice =
      individualElectricityPriceInDBSchema.safeParse(individualElectricityPrice)
    if (
      !validateOldIndividualElectricityPrice.success ||
      !validateNewIndividualElectricityPrice.success ||
      validateOldIndividualElectricityPrice.data.contractType !==
        validateNewIndividualElectricityPrice.data.contractType
    ) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Invalid individual electricity price',
      })
    }
    // It is safe, we can update the guest
    await tx.guest.update({
      where: {
        usagePointId: updatedQuickQuote.usagePointId,
      },
      data: {
        individualElectricityPrice,
      },
    })
  })
}
