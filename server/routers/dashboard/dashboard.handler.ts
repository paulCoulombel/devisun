import { prisma } from '@/lib/prisma'
import { ProtectedProcedureContext } from '@/server/trpc'
import { subMonths, subWeeks } from 'date-fns'

export const getFirstSectionDataHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const [dynamicQQCount, invitationNotAcceptedCount] = await Promise.all([
    prisma.quickQuote.count({
      where: {
        organizationId: ctx.user.organizationId,
      },
    }),
    prisma.guestInvitation.count({
      where: {
        organizationId: ctx.user.organizationId,
        AND: [
          {
            dataConnectConsent: null,
          },
          {
            dataConsoElecConsent: null,
          },
        ],
      },
    }),
  ])
  return {
    dynamicQQCount,
    invitationNotAcceptedCount,
  }
}

export const getSecondSectionDataHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const [
    currentMonthTotalPrice,
    lastMonthTotalPrice,
    currentMonthCount,
    lastMonthCount,
    currentMonthDataConnectConsentCount,
    lastMonthDataConnectConsentCount,
    currentMonthDataConsoElecConsentCount,
    lastMonthDataConsoElecConsentCount,
  ] = await Promise.all([
    prisma.quickQuote
      .aggregate({
        where: {
          organizationId: ctx.user.organizationId,
          createdAt: {
            gte: subMonths(new Date(), 1),
          },
        },
        _sum: {
          totalPrice: true,
        },
      })
      .then((res) => res._sum.totalPrice ?? 0),
    prisma.quickQuote
      .aggregate({
        where: {
          organizationId: ctx.user.organizationId,
          createdAt: {
            lt: subMonths(new Date(), 1),
            gte: subMonths(new Date(), 2),
          },
        },
        _sum: {
          totalPrice: true,
        },
      })
      .then((res) => res._sum.totalPrice ?? 0),
    prisma.quickQuote.count({
      where: {
        organizationId: ctx.user.organizationId,
        createdAt: {
          gte: subMonths(new Date(), 1),
        },
      },
    }),
    prisma.quickQuote.count({
      where: {
        organizationId: ctx.user.organizationId,
        createdAt: {
          lt: subMonths(new Date(), 1),
          gte: subMonths(new Date(), 2),
        },
      },
    }),
    prisma.dataConnectConsent.count({
      where: {
        organizationId: ctx.user.organizationId,
        consentedAt: {
          gte: subMonths(new Date(), 1),
        },
        isActive: true,
      },
    }),
    prisma.dataConnectConsent.count({
      where: {
        organizationId: ctx.user.organizationId,
        consentedAt: {
          lt: subMonths(new Date(), 1),
          gte: subMonths(new Date(), 2),
        },
        isActive: true,
      },
    }),
    prisma.dataConsoElecConsent.count({
      where: {
        organizationId: ctx.user.organizationId,
        createdAndConsentedAt: {
          gte: subMonths(new Date(), 1),
        },
        isActive: true,
      },
    }),
    prisma.dataConsoElecConsent.count({
      where: {
        organizationId: ctx.user.organizationId,
        createdAndConsentedAt: {
          lt: subMonths(new Date(), 1),
          gte: subMonths(new Date(), 2),
        },
        isActive: true,
      },
    }),
  ])
  return {
    currentMonthTotalPrice,
    totalPriceGrowth:
      lastMonthTotalPrice > 0
        ? ((currentMonthTotalPrice - lastMonthTotalPrice) /
            lastMonthTotalPrice) *
          100
        : currentMonthTotalPrice > 0
          ? 100
          : 0,
    currentMonthCount,
    countGrowth:
      lastMonthCount > 0
        ? ((currentMonthCount - lastMonthCount) / lastMonthCount) * 100
        : currentMonthCount > 0
          ? 100
          : 0,
    currentMonthConsentCount:
      currentMonthDataConsoElecConsentCount +
      currentMonthDataConnectConsentCount,
    consentCountGrowth:
      lastMonthDataConnectConsentCount + lastMonthDataConsoElecConsentCount > 0
        ? ((currentMonthDataConnectConsentCount +
            currentMonthDataConsoElecConsentCount -
            lastMonthDataConnectConsentCount -
            lastMonthDataConnectConsentCount) /
            (lastMonthDataConnectConsentCount +
              lastMonthDataConsoElecConsentCount)) *
          100
        : currentMonthDataConnectConsentCount +
              currentMonthDataConsoElecConsentCount >
            0
          ? 100
          : 0,
    averageQQPrice: currentMonthTotalPrice / currentMonthCount,
  }
}

export const getRecentQQ = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const recentDynamicQQ = await prisma.quickQuote.findMany({
    where: {
      organizationId: ctx.user.organizationId,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 5,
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
  })
  const recentFrozenQQ = await prisma.frozenQuickQuote.findMany({
    where: {
      organizationId: ctx.user.organizationId,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 5,
    select: {
      id: true,
      quickQuoteName: true,
      createdAt: true,
      creatorName: true,
    },
  })
  let indexFrozenQQ = 0
  let indexDynamicQQ = 0
  const recentQQ: {
    id: string
    createdAt: Date
    quickQuoteName: string
    creatorName: string
    isFrozen: boolean
  }[] = []
  const NUMBER_MAX_QQ_DISPLAY = 5
  for (
    let qqNumber = 0;
    qqNumber <
    Math.min(
      NUMBER_MAX_QQ_DISPLAY,
      recentDynamicQQ.length + recentFrozenQQ.length,
    );
    qqNumber++
  ) {
    if (
      indexDynamicQQ >= recentDynamicQQ.length &&
      indexFrozenQQ < recentFrozenQQ.length
    ) {
      recentQQ.push({ ...recentFrozenQQ[indexFrozenQQ], isFrozen: true })
      indexFrozenQQ++
    } else if (
      indexFrozenQQ >= recentFrozenQQ.length &&
      indexDynamicQQ < recentDynamicQQ.length
    ) {
      recentQQ.push({
        id: recentDynamicQQ[indexDynamicQQ].id,
        createdAt: recentDynamicQQ[indexDynamicQQ].createdAt,
        quickQuoteName: recentDynamicQQ[indexDynamicQQ].quickQuoteName,
        creatorName:
          recentDynamicQQ[indexDynamicQQ].creator.firstName +
          ' ' +
          recentDynamicQQ[indexDynamicQQ].creator.lastName,
        isFrozen: false,
      })
      indexDynamicQQ++
    } else if (
      recentDynamicQQ[indexDynamicQQ].createdAt.getTime() >
      recentFrozenQQ[indexFrozenQQ].createdAt.getTime()
    ) {
      recentQQ.push({
        id: recentDynamicQQ[indexDynamicQQ].id,
        createdAt: recentDynamicQQ[indexDynamicQQ].createdAt,
        quickQuoteName: recentDynamicQQ[indexDynamicQQ].quickQuoteName,
        creatorName:
          recentDynamicQQ[indexDynamicQQ].creator.firstName +
          ' ' +
          recentDynamicQQ[indexDynamicQQ].creator.lastName,
        isFrozen: false,
      })
      indexDynamicQQ++
    } else {
      recentQQ.push({ ...recentFrozenQQ[indexFrozenQQ], isFrozen: true })
      indexFrozenQQ++
    }
  }
  return recentQQ
}

export const getThirdSectionDataHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const [recentQQ, dataConsoElecRecentConsent, dataConnectRecentConsent] =
    await Promise.all([
      getRecentQQ({ ctx }),
      prisma.dataConsoElecConsent.findMany({
        where: {
          organizationId: ctx.user.organizationId,
          createdAndConsentedAt: {
            gte: subWeeks(new Date(), 2),
          },
        },
        select: {
          guest: {
            select: {
              lastName: true,
              firstName: true,
            },
          },
          createdAndConsentedAt: true,
        },
      }),
      prisma.dataConnectConsent.findMany({
        where: {
          organizationId: ctx.user.organizationId,
          consentedAt: {
            gte: subWeeks(new Date(), 2),
          },
        },
        select: {
          guest: {
            select: {
              lastName: true,
              firstName: true,
            },
          },
          consentedAt: true,
        },
      }),
    ])
  const recentGuest = dataConsoElecRecentConsent
    .reduce(
      (acc, { guest, createdAndConsentedAt }) => {
        if (!createdAndConsentedAt) return acc
        return acc.concat(
          guest.map((name) => ({
            ...name,
            consentedAt: createdAndConsentedAt,
          })),
        )
      },
      [] as {
        firstName: string | null
        lastName: string
        consentedAt: Date
      }[],
    )
    .concat(
      dataConnectRecentConsent
        .map(({ guest, consentedAt }) => {
          if (!consentedAt || !guest?.lastName) return null
          return {
            ...guest,
            consentedAt,
          }
        })
        .filter((guest) => guest !== null),
    )
  return {
    recentQQ,
    recentGuest,
  }
}

export const getFourthSectionDataHandler = async ({
  ctx,
}: {
  ctx: ProtectedProcedureContext
}) => {
  const [frozenQQTotalPower, frozenQQPrices, qqPrices, activeClientCount] =
    await Promise.all([
      prisma.frozenQuickQuote
        .aggregate({
          where: {
            organizationId: ctx.user.organizationId,
          },
          _sum: {
            totalPower: true,
          },
        })
        .then((res) => res._sum.totalPower ?? 0),
      prisma.frozenQuickQuote.findMany({
        where: {
          organizationId: ctx.user.organizationId,
        },
        select: {
          totalPrice: true,
          createdAt: true,
        },
      }),
      prisma.quickQuote.findMany({
        where: {
          organizationId: ctx.user.organizationId,
        },
        select: {
          totalPrice: true,
          createdAt: true,
        },
      }),
      prisma.guest.count({
        where: {
          OR: [
            {
              dataConnectConsents: {
                some: {
                  organizationId: ctx.user.organizationId,
                },
              },
            },
            {
              dataConsoElecConsents: {
                some: {
                  organizationId: ctx.user.organizationId,
                },
              },
            },
          ],
        },
      }),
    ])

  const weeklyData = new Map<string, { count: number; revenue: number }>()
  qqPrices.forEach(({ createdAt, totalPrice }) => {
    const date = new Date(createdAt)
    const weekStart = new Date(date.setDate(date.getDate() - date.getDay()))
    const weekKey = weekStart.toISOString().split('T')[0]

    if (!weeklyData.has(weekKey)) {
      weeklyData.set(weekKey, { count: 0, revenue: 0 })
    }
    weeklyData.get(weekKey)!.count += 1
    weeklyData.get(weekKey)!.revenue += totalPrice
  })
  frozenQQPrices.forEach(({ createdAt, totalPrice }) => {
    const date = new Date(createdAt)
    const weekStart = new Date(date.setDate(date.getDate() - date.getDay()))
    const weekKey = weekStart.toISOString().split('T')[0]

    if (!weeklyData.has(weekKey)) {
      weeklyData.set(weekKey, { count: 0, revenue: 0 })
    }
    weeklyData.get(weekKey)!.count += 1
    weeklyData.get(weekKey)!.revenue += totalPrice
  })

  const chartData = Array.from(weeklyData.entries())
    .map(([week, { count, revenue }]) => ({
      week,
      count,
      revenue: Math.round(revenue),
    }))
    .sort((a, b) => new Date(a.week).getTime() - new Date(b.week).getTime())

  return {
    chartData,
    averagePower: Math.round(frozenQQTotalPower / frozenQQPrices.length),
    averagePrice: Math.round(
      frozenQQPrices.reduce((acc, { totalPrice }) => acc + totalPrice, 0) +
        qqPrices.reduce((acc, { totalPrice }) => acc + totalPrice, 0) /
          (frozenQQPrices.length + qqPrices.length),
    ),
    activeClientCount,
  }
}
