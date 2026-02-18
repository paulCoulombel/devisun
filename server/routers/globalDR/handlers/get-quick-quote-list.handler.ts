import { prisma } from '@/lib/prisma'
import { ProtectedProcedureContext } from '@/server/trpc'

export const getQuickQuoteHeaderListHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const { organizationId } = ctx.user
  const quickQuoteList = await prisma.quickQuote.findMany({
    where: { organizationId },
    select: {
      id: true,
      quickQuoteName: true,
      createdAt: true,
      creator: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const quickQuoteHeaderList = quickQuoteList.map((quickQuoteHeader) => ({
    id: quickQuoteHeader.id,
    quickQuoteName: quickQuoteHeader.quickQuoteName,
    createdAt: quickQuoteHeader.createdAt,
    creatorName:
      quickQuoteHeader.creator.firstName +
      ' ' +
      quickQuoteHeader.creator.lastName,
    frozen: false,
  }))

  const frozenQuickQuoteList = await prisma.frozenQuickQuote.findMany({
    where: { organizationId },
    select: {
      id: true,
      quickQuoteName: true,
      createdAt: true,
      creatorName: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  const frozenQuickQuoteHeaderList = frozenQuickQuoteList.map(
    (quickQuoteHeader) => ({
      ...quickQuoteHeader,
      frozen: true,
    }),
  )
  return quickQuoteHeaderList.concat(frozenQuickQuoteHeaderList)
}
