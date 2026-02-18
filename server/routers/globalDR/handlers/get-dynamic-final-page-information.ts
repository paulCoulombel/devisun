import { ProtectedProcedureContext } from '@/server/trpc'
import { TRPCError } from '@trpc/server'
import { getStructureListHandler } from '../../structure/structure.handler'
import { getGlobalDRInputType } from '../globalDR.schema'
import { getCalculationsResult } from '../globalDR.service'
import { getInverterListHandler } from '../../inverter/inverter.handler'

export const getDynamicFinalPageInformationHandler = async ({
  input,
  ctx,
}: {
  input: getGlobalDRInputType
  ctx: ProtectedProcedureContext
}) => {
  const { quickQuoteId } = input
  const { organizationId } = ctx.user
  const result = await getCalculationsResult(
    quickQuoteId,
    organizationId,
  ).catch((error) => {
    console.error('Error while retrieving the calculations', error)
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Error while retrieving the calculations from the database',
    })
  })
  const structureList = await getStructureListHandler({ ctx })
  const inverterList = await getInverterListHandler({ ctx })
  return {
    ...result,
    structureList,
    inverterList: inverterList.map(({ id, model, label }) => ({
      id,
      model,
      label,
    })),
  }
}
