import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import { getGlobalDRInputType } from '../globalDR.schema'
import { getFrozenCalculationsResult } from '../globalDR.service'

export const getFrozenFinalPageInformationHandler = async ({
  input,
  ctx,
}: {
  input: getGlobalDRInputType
  ctx: ProtectedProcedureContext
}) => {
  const { quickQuoteId } = input
  const { organizationId } = ctx.user
  return await getFrozenCalculationsResult(quickQuoteId, organizationId).catch(
    (error) => {
      console.error('Error while retrieving the calculations', error)
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Error while retrieving the calculations from the database',
      })
    },
  )
}
