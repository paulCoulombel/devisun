import { router, userProcedure } from '../../trpc'
import { createFinalPagePdfHandler } from './pdf.handler'
import { createFinalPagePdfInputSchema } from './pdf.schema'

export const pdfRouter = router({
  createFinalPagePdf: userProcedure
    .input(createFinalPagePdfInputSchema)
    .mutation(createFinalPagePdfHandler),
})
