import { sendEnedisGuestInvitation } from '@/lib/mail'
import { prisma } from '@/lib/prisma'
import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import { gzipSync } from 'zlib'
import { CreateConsentInput } from './enedis.schema'

export const createConsentHandler = async ({
  input: { guestInvitationId, ...input },
}: {
  input: CreateConsentInput
}) => {
  const guestInvitation = await prisma.guestInvitation.findUnique({
    where: { id: guestInvitationId },
  })
  if (!guestInvitation) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Guest invitation not found',
    })
  }
  if (input.isLinkyUsagePoint) {
    // if a consent already exists, return its state
    const existingConsent = await prisma.dataConnectConsent.findUnique({
      where: { guestInvitationId },
      select: { state: true, isActive: true },
    })
    if (existingConsent && !existingConsent.isActive) {
      return existingConsent.state
    }
    if (existingConsent && existingConsent.isActive) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'An active consent already exists for this invitation',
      })
    }
    const consent = await prisma.dataConnectConsent.create({
      data: {
        isActive: false,
        consentDuration: 'P2Y',
        organizationId: guestInvitation.organizationId,
        guestInvitationId,
      },
    })
    return consent.state
  } else {
    const signatureCompress = new Uint8Array(gzipSync(input.signature))
    const existingConsent = await prisma.dataConsoElecConsent.findUnique({
      where: { guestInvitationId },
      select: { state: true, isActive: true },
    })
    if (existingConsent && !existingConsent.isActive) {
      return existingConsent.state
    }
    if (existingConsent && existingConsent.isActive) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'An active consent already exists for this invitation',
      })
    }
    const consent = await prisma.dataConsoElecConsent.create({
      data: {
        isActive: false,
        consentDuration: 'P2Y',
        organizationId: guestInvitation.organizationId,
        guestInvitationId,
        isAuthorized: input.guestData.isProfessional
          ? input.guestData.isAuthorized
          : null,
        lastName: input.guestData.lastName,
        firstName: input.guestData.firstName,
        gender: input.guestData.gender,
        city: input.guestData.city,
        postalCode: input.guestData.postalCode,
        streetAddress: input.guestData.address,
        phone: input.guestData.isProfessional ? null : input.guestData.phone,
        email: input.guestData.isProfessional ? null : input.guestData.email,
        siret: input.guestData.isProfessional ? input.guestData.siret : null,
        typeOfEntity: input.guestData.isProfessional
          ? input.guestData.typeOfEntity
          : null,
        companyName: input.guestData.isProfessional
          ? input.guestData.companyName
          : null,
        socialDenomination: input.guestData.isProfessional
          ? input.guestData.socialDenomination
          : null,
        isProfessional: input.guestData.isProfessional,
        createdAndConsentedAt: new Date(),
        usagePointId: input.usagePointIds,

        signature: signatureCompress,
      },
    })
    return consent.state
  }
}

export const sendInvitationLinkHandler = async ({
  input: { email, isLinkyUsagePoint },
  ctx,
}: {
  input: { email: string; isLinkyUsagePoint: boolean }
  ctx: ProtectedProcedureContext
}) => {
  const guestInvitation = await prisma.guestInvitation.create({
    data: {
      email,
      organizationId: ctx.user.organizationId,
    },
    select: {
      id: true,
      organization: {
        select: {
          name: true,
        },
      },
    },
  })

  const link = isLinkyUsagePoint
    ? `${process.env.DOMAIN}/guests/consent/dataConnect?invitationId=${guestInvitation.id}`
    : `${process.env.DOMAIN}/guests/consent/dataConsoElec?invitationId=${guestInvitation.id}`

  await sendEnedisGuestInvitation(
    email,
    link,
    guestInvitation.organization.name,
  )
}

export const getInfosFromValidInvitationHandler = async ({
  input: { invitationId },
}: {
  input: { invitationId: string | null }
}) => {
  if (!invitationId) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Invitation ID is required',
    })
  }
  const invitation = await prisma.guestInvitation.findUnique({
    where: { id: invitationId },
    select: {
      id: true,
      email: true,
      organization: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })

  if (!invitation) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Invitation not found',
    })
  }

  return {
    email: invitation.email,
    organizationId: invitation.organization.id,
    organizationName: invitation.organization.name,
  }
}
