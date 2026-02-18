import { prisma } from '@/lib/prisma'
import { ProtectedProcedureContext } from '@/server/trpc'

export const getStructureListHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const structureList = await prisma.structure.findMany({
    where: {
      organizationId: ctx.user.organizationId,
    },
    select: {
      id: true,
      label: true,
    },
  })
  return structureList
}
