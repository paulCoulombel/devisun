import { ProtectedProcedureContext } from '@/server/trpc'
import { deleteQuickQuoteHandlerInputType } from '../globalDR.schema'
import { deleteFrozenQuickQuote, deleteQuickQuote } from '../globalDR.service'

export const deleteQuickQuoteHandler = async ({
  input,
  ctx,
}: {
  input: deleteQuickQuoteHandlerInputType
  ctx: ProtectedProcedureContext
}) => {
  // Only super users can delete quick quotes
  const { quickQuoteId, isFrozen } = input
  const { organizationId } = ctx.user
  if (isFrozen) {
    await deleteFrozenQuickQuote({ quickQuoteId, organizationId })
    return
  }
  await deleteQuickQuote({ quickQuoteId, organizationId })
}
