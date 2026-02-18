import { z } from 'zod'
import { publicProcedure, router, userProcedure } from '../../trpc'
import { activateConsentHandler } from './dataConnect-handler/activateConsent'
import { updateGuestConsumptionWithDataConnectHandler } from '@/API/enedis/updateGuestConsumption'
import {
  createConsentHandler,
  getInfosFromValidInvitationHandler,
  sendInvitationLinkHandler,
} from './enedis.handler'
import {
  createConsentInputSchema,
  sendInvitationLinkInputSchema,
} from './enedis.schema'

export const enedisRouter = router({
  /** This procedure is meant to be invoked whenever a user clicks on the enedis button, it creates a guest with empty information */
  createConsent: publicProcedure
    .input(createConsentInputSchema)
    .mutation(createConsentHandler),
  activateConsent: publicProcedure
    .input(
      z.object({
        usagePointId: z.string(),
        state: z.string(),
        emailVerificationToken: z.string().optional(),
      }),
    )
    .query(activateConsentHandler),
  updateGuestConsumptionWithDataConnectHandler: publicProcedure
    .input(z.object({ usagePointId: z.string() }))
    .mutation(updateGuestConsumptionWithDataConnectHandler),
  /**
   * This procedure is called on the /guest/consent?invitationId=string route.
   * It retrieves the necessary information for the CustomerJourney component to load.
   */
  getInfosFromValidInvitation: publicProcedure
    .input(z.object({ invitationId: z.string().nullable() }))
    .query(getInfosFromValidInvitationHandler),
  /** This procedure is called when a logged-in user wants to send an invitation link to a guest. */
  sendInvitationLink: userProcedure
    .input(sendInvitationLinkInputSchema)
    .mutation(sendInvitationLinkHandler),
})
