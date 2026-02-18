import { sendConsentConfirmationEmail } from '@/lib/mail'
import { prisma } from '@/lib/prisma'
import { Tuple } from '@/type-helpers'
import { TRPCError } from '@trpc/server'
import {
  addHours,
  eachDayOfInterval,
  setHours,
  startOfMonth,
  subYears,
} from 'date-fns'
import { gzipSync } from 'zlib'
import { fetchGuestBasicInfo } from '@/API/enedis/basicInfo'

/** cspell:words firstname lastname servc BTINF offpeak cust */

/**
 * The role of this handler is to :
 * - activate the consent for given usage point and organization
 * - fetch the guest basic info (name, address, contact, contract etc...)
 * - depending on those pieces of information, create a plausible guest consumption data.
 * - create the guest in the database with the fetched info + the generated consumption data.
 * - return the necessary information for the thanks page to load.
 */
export const activateConsentHandler = async ({
  input: { state, usagePointId, emailVerificationToken },
}: {
  input: {
    state: string
    usagePointId: string
    /**
     * This token is sent by email to the guest if he has already given his consent to an organization and is about to give it to an other one.
     * If we're in that scenario, this token is provided to the procedure.
     */
    emailVerificationToken?: string
  }
}): Promise<{
  hasSentEmail: boolean
  guestFirstName: string | null
  organizationName: string
  invitationId: string
  usagePointId: string
}> => {
  //1st step : See if the state corresponds to a consent request
  const existingConsent = await prisma.dataConnectConsent.findUnique({
    where: { state },
    select: {
      state: true,
      guestInvitation: {
        select: {
          id: true,
          email: true,
        },
      },
      organization: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })

  if (!existingConsent) {
    console.error(`No consent found for the given state : ${state}`)
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: `No consent found for the given state : ${state}`,
    })
  }

  //2nd step : See if the usagePointId corresponds to an existing guest or not
  const existingGuest = await prisma.guest.findUnique({
    where: { usagePointId },
    select: {
      usagePointId: true,
      email: true,
      firstName: true,
      dataConnectConsents: {
        where: {
          isActive: true,
        },
        select: {
          organizationId: true,
        },
      },
    },
  })

  if (existingGuest) {
    const { hasSentEmail } = await handleExistingGuest({
      guest: existingGuest,
      organization: existingConsent.organization,
      emailVerificationToken,
      state,
    })
    return {
      invitationId: existingConsent.guestInvitation.id,
      usagePointId,
      hasSentEmail,
      guestFirstName: existingGuest.firstName,
      organizationName: existingConsent.organization.name,
    }
  }

  const guestBasicInfo = await fetchGuestBasicInfo(usagePointId)
  const guestFakeConsumption = generateGuestFakeConsumption({
    dailyConsumption: guestBasicInfo.dailyConsumption,
  })
  const hourlyConsumptionJson = JSON.stringify(guestFakeConsumption)
  const hourlyConsumptionBuffer = gzipSync(hourlyConsumptionJson)
  const hourlyConsumptionCompressed = new Uint8Array(hourlyConsumptionBuffer)

  const updatedConsent = await prisma.dataConnectConsent.update({
    where: { state },
    data: {
      isActive: true,
      consentedAt: new Date(),
      guest: {
        create: {
          city: guestBasicInfo.city,
          country: guestBasicInfo.country,
          lastName: guestBasicInfo.lastName,
          phone: guestBasicInfo.phone,
          postalCode: guestBasicInfo.postalCode,
          streetAddress: guestBasicInfo.streetAddress,
          usagePointId: guestBasicInfo.usagePointId,
          individualElectricityPrice: guestBasicInfo.individualElectricityPrice,
          firstName: guestBasicInfo.firstName,
          latitude: guestBasicInfo.latitude,
          longitude: guestBasicInfo.longitude,
          email: existingConsent.guestInvitation.email,
          consumptionCounterWithWeight: 9999,
          daysWithNoConsumptionCount: 365,
          hourlyConsumption: hourlyConsumptionCompressed,
        },
      },
    },
    select: {
      guest: {
        select: {
          usagePointId: true,
        },
      },
    },
  })

  // link existing quick quotes of this customer to the new guest
  const customerQuickQuotes = await prisma.quickQuote.findMany({
    where: {
      manuallyEnteredUsagePointId: updatedConsent.guest?.usagePointId,
      organizationId: existingConsent.organization.id,
    },
    select: {
      id: true,
    },
  })
  for (const { id } of customerQuickQuotes) {
    await prisma.quickQuote.update({
      where: { id },
      data: {
        customer: {
          connect: {
            usagePointId: updatedConsent.guest?.usagePointId,
          },
        },
        isConsentGiven: true,
      },
    })
  }

  return {
    invitationId: existingConsent.guestInvitation.id,
    usagePointId,
    hasSentEmail: false,
    guestFirstName: guestBasicInfo.firstName || null,
    organizationName: existingConsent.organization.name,
  }
}
/**
 * When a guest already exists in the database, we have 3 scenarios to handle :
 * 1. The guest has already given his consent to this organization : we do nothing
 * 2. The guest has not yet received an email verification token to make sure that he wants to give his consent to this organization : we create a new token and send an email
 * 3. The guest clicked on the link received by email to confirm that he wants to give his consent : we activate the consent
 */
const handleExistingGuest = async ({
  guest,
  organization,
  emailVerificationToken,
  state,
}: {
  guest: {
    usagePointId: string
    email: string
    dataConnectConsents: { organizationId: string }[]
  }
  state: string
  organization: { id: string; name: string }
  emailVerificationToken?: string
}): Promise<{ hasSentEmail: boolean }> => {
  // 1st case : the guest has already given his consent to this organization
  if (
    guest.dataConnectConsents.some(
      (consent) => consent.organizationId === organization.id,
    )
  ) {
    return {
      hasSentEmail: false,
    }
  }
  // 2nd case : the guest has not yet received an
  // email verification token to make sure that he wants to give his consent to this organization.
  if (!emailVerificationToken) {
    const verificationToken = await prisma.guestConsentVerificationToken.create(
      {
        data: {
          guestUsagePointId: guest.usagePointId,
          expiresAt: addHours(new Date(), 2),
          organizationId: organization.id,
        },
      },
    )
    const link = `${process.env.DOMAIN}/guests/consent/thanks?state=${state}&usage_point_id=${guest.usagePointId}&email_verification_token=${verificationToken.token}`
    await sendConsentConfirmationEmail(guest.email, link, organization.name)
    return {
      hasSentEmail: true,
    }
  }

  // 3rd case : the guest clicked on the link received by email to confirm that he wants to give his consent
  const validVerificationToken =
    await prisma.guestConsentVerificationToken.findUnique({
      where: {
        token: emailVerificationToken,
      },
    })
  if (!validVerificationToken) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Invalid email verification token',
    })
  }
  const updatedConsent = await prisma.dataConnectConsent.update({
    where: { state },
    data: {
      isActive: true,
      consentedAt: new Date(),
      guest: {
        connect: {
          usagePointId: guest.usagePointId,
        },
      },
    },
    select: {
      guest: {
        select: {
          usagePointId: true,
        },
      },
    },
  })
  // link existing quick quotes of this customer to the new guest
  const customerQuickQuotes = await prisma.quickQuote.findMany({
    where: {
      manuallyEnteredUsagePointId: updatedConsent.guest?.usagePointId,
      organizationId: organization.id,
    },
    select: {
      id: true,
    },
  })
  for (const { id } of customerQuickQuotes) {
    await prisma.quickQuote.update({
      where: { id },
      data: {
        customer: {
          connect: {
            usagePointId: updatedConsent.guest?.usagePointId,
          },
        },
        isConsentGiven: true,
      },
    })
  }
  return {
    hasSentEmail: false,
  }
}

/**
 * This function generates a plausible fake consumption data for a guest.
 */
const generateGuestFakeConsumption = ({
  dailyConsumption,
}: {
  dailyConsumption: { date: Date; value: number }[]
}): Array<{
  date: Date
  consumption: Tuple<24, number>
}> => {
  const START_OF_PERIOD = setHours(subYears(startOfMonth(new Date()), 1), 12)
  const END_OF_PERIOD = setHours(startOfMonth(new Date()), 12)
  return eachDayOfInterval({
    start: START_OF_PERIOD,
    end: END_OF_PERIOD,
  }).map((date) => {
    const consumptionOfThatDay = dailyConsumption.find(
      (daily) =>
        daily.date.getFullYear() === date.getFullYear() &&
        daily.date.getMonth() === date.getMonth() &&
        daily.date.getDate() === date.getDate(),
    )
    return {
      date,
      consumption: consumptionOfThatDay
        ? (Array.from({ length: 24 }).map(
            () => consumptionOfThatDay.value / 24,
          ) as Tuple<24, number>)
        : (Array.from({ length: 24 }).map(
            () => dailyConsumption[0].value / 24,
          ) as Tuple<24, number>),
    }
  })
}
