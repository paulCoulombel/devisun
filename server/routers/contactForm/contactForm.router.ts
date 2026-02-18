import z from 'zod'
import { adminProcedure, publicProcedure, router } from '../../trpc'
import {
  deleteContactInformationHandler,
  getAllContactInformationHandler,
  markContactInformationAsContactedHandler,
  saveContactFormHandler,
} from './contactForm.handler'
import { saveContactFormInputSchema } from './contactForm.schema'

export const contactFormRouter = router({
  saveContactForm: publicProcedure
    .input(saveContactFormInputSchema)
    .mutation(saveContactFormHandler),
  getAllContactInformation: adminProcedure.query(
    getAllContactInformationHandler,
  ),
  markContactInformationAsContacted: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(markContactInformationAsContactedHandler),
  deleteContactInformation: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(deleteContactInformationHandler),
})
