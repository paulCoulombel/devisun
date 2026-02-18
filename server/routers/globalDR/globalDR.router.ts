import { router, superUserProcedure, userProcedure } from '../../trpc'
import {
  createGlobalDRInputSchema,
  deleteQuickQuoteHandlerInputSchema,
  editQuickQuoteInputSchema,
  freezeQuickQuoteHandlerInputSchema,
  getGlobalDRInputSchema,
} from './globalDR.schema'
import { createGlobalDRHandler } from './handlers/create-quick-quote.handler'
import { deleteQuickQuoteHandler } from './handlers/delete-quick-quote.handler'
import { editQuickQuoteHandler } from './handlers/edit-quick-quote.handler'
import { freezeQuickQuoteHandler } from './handlers/freeze-quick-quote.handler'
import { getDynamicFinalPageInformationHandler } from './handlers/get-dynamic-final-page-information'
import { getFrozenFinalPageInformationHandler } from './handlers/get-frozen-final-page-information'
import { getQuickQuoteHeaderListHandler } from './handlers/get-quick-quote-list.handler'

export const globalDRRouter = router({
  createGlobalDR: userProcedure
    .input(createGlobalDRInputSchema)
    .mutation(createGlobalDRHandler),
  getFrozenFinalPageInformation: userProcedure
    .input(getGlobalDRInputSchema)
    .query(getFrozenFinalPageInformationHandler),
  getDynamicFinalPageInformation: userProcedure
    .input(getGlobalDRInputSchema)
    .query(getDynamicFinalPageInformationHandler),
  editQuickQuote: userProcedure
    .input(editQuickQuoteInputSchema)
    .mutation(editQuickQuoteHandler),
  freezeQuickQuote: userProcedure
    .input(freezeQuickQuoteHandlerInputSchema)
    .mutation(freezeQuickQuoteHandler),
  deleteQuickQuote: superUserProcedure // Only super users can delete quick quotes
    .input(deleteQuickQuoteHandlerInputSchema)
    .mutation(deleteQuickQuoteHandler),
  /**
   * Fetches the quick quotes of the authenticated user's organization.
   * It uses the server side session to do so.
   */
  getQuickQuoteHeaderList: userProcedure.query(getQuickQuoteHeaderListHandler),
})
