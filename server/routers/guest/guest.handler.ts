import { prisma } from '@/lib/prisma'
import { IndividualElectricityPrice } from '@/objects/type'
import { ProtectedProcedureContext } from '@/server/trpc'
import { GuestList } from './guest.schema'

export const getGuestListHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}): Promise<GuestList> => {
  const guestList = await prisma.guest.findMany({
    where: {
      dataConnectConsents: {
        some: {
          organizationId: ctx.user.organizationId,
          isActive: true,
        },
      },
    },
    select: {
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      streetAddress: true,
      city: true,
      postalCode: true,
      usagePointId: true,
      country: true,
      individualElectricityPrice: true,
    },
  })
  const filteredGuests = guestList.map((guest) => {
    if (guest.individualElectricityPrice !== null) {
      return {
        ...guest,
        individualElectricityPrice:
          guest.individualElectricityPrice as IndividualElectricityPrice,
      }
    }
  })
  return filteredGuests.filter((guest) => !!guest)
}
