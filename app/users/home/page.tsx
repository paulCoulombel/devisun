'use client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { customRoundUnit, formatCurrency } from '@/lib/utils/formatters'
import { trpc } from '@/server/client'
import clsx from 'clsx'
import {
  Award,
  Building,
  Euro,
  FileText,
  Mail,
  MapPin,
  Target,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Zap,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon: React.ReactNode
  trend?: { value: number; label: string }
}

function StatCard({ title, value, description, icon, trend }: StatCardProps) {
  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-md font-medium">{title}</CardTitle>
        <div className={'text-muted-foreground'}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
        {trend && (
          <div className={'flex items-center pt-2 text-green-600'}>
            {trend.value >= 0 ? (
              <TrendingUp className="mr-1 h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="mr-1 h-4 w-4 text-red-600" />
            )}
            <span
              className={clsx('text-xs font-medium', {
                'text-green-600': trend.value >= 0,
                'text-red-600': trend.value < 0,
              })}
            >
              {trend.value > 0 ? '+' : ''}
              {trend.value}% {trend.label}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-[120px]" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="mb-2 h-8 w-[80px]" />
              <Skeleton className="h-3 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const dashboardT = useTranslations('users.dashboard')
  return (
    <div className="container mx-auto space-y-8 p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">{dashboardT('title')}</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {dashboardT('description')}
        </p>
      </div>
      <FirstSection />
      <Separator />
      <SecondSection />
      <Separator />
      <ThirdSection />
      <Separator />
      <FourthSection />
    </div>
  )
}

const FirstSection = () => {
  const dashboardT = useTranslations('users.dashboard')
  const { data, isLoading } = trpc.dashboard.getFirstSectionData.useQuery()
  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="mb-2 h-8 w-[80px]" />
                <Skeleton className="h-3 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }
  const { dynamicQQCount, invitationNotAcceptedCount } = data
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="border-2 border-primary/20 bg-primary/5 shadow-lg transition-all hover:border-primary/30 hover:shadow-xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold text-primary">
            {dashboardT('dynamic_quick_quotes')}
          </CardTitle>
          <div className="text-primary">
            <Zap className="h-6 w-6" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-primary">
            {dynamicQQCount}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {dashboardT('quotes_in_progress', { count: dynamicQQCount })}
          </p>
        </CardContent>
      </Card>

      <Card className="border-2 border-orange-200/40 bg-orange-50/10 shadow-lg transition-all hover:border-orange-300/50 hover:shadow-xl dark:border-orange-400/30 dark:bg-orange-900/10 dark:hover:border-orange-400/40">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-semibold text-orange-700 dark:text-orange-400">
            {dashboardT('pending_invitations')}
          </CardTitle>
          <div className="text-orange-600 dark:text-orange-400">
            <Mail className="h-6 w-6" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-orange-700 dark:text-orange-400">
            {invitationNotAcceptedCount}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {dashboardT('pending_invitations_description')}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

const SecondSection = () => {
  const dashboardT = useTranslations('users.dashboard')
  const { data, isLoading } = trpc.dashboard.getSecondSectionData.useQuery()
  if (isLoading || !data) {
    return <LoadingSkeleton />
  }
  const {
    averageQQPrice,
    consentCountGrowth,
    countGrowth,
    currentMonthConsentCount,
    currentMonthCount,
    currentMonthTotalPrice,
    totalPriceGrowth,
  } = data
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title={dashboardT('monthly_revenue')}
        value={formatCurrency(customRoundUnit(currentMonthTotalPrice, 2))}
        description={dashboardT('monthly_revenue_description')}
        icon={<Euro className="h-8 w-8" />}
        trend={{
          value: customRoundUnit(totalPriceGrowth, 0),
          label: dashboardT('vs_previous_month'),
        }}
      />
      <StatCard
        title={dashboardT('quotes_created')}
        value={currentMonthCount}
        description={dashboardT('quotes_created_description')}
        icon={<FileText className="h-8 w-8" />}
        trend={{
          value: customRoundUnit(countGrowth, 0),
          label: dashboardT('vs_previous_month'),
        }}
      />
      <StatCard
        title={dashboardT('consents_created')}
        value={currentMonthConsentCount}
        description={dashboardT('consents_created_description')}
        icon={<UserCheck className="h-8 w-8" />}
        trend={{
          value: customRoundUnit(consentCountGrowth, 0),
          label: dashboardT('vs_previous_month'),
        }}
      />
      <StatCard
        title={dashboardT('average_quote_value')}
        value={formatCurrency(customRoundUnit(averageQQPrice, 2))}
        description={dashboardT('average_quote_value_description')}
        icon={<Target className="h-8 w-8" />}
      />
    </div>
  )
}

const ThirdSection = () => {
  const router = useRouter()
  const dashboardT = useTranslations('users.dashboard')
  const { data, isLoading } = trpc.dashboard.getThirdSectionData.useQuery()
  if (isLoading || !data) {
    return (
      <div className="flex w-full flex-col gap-8 lg:flex-row">
        <div className="grid w-full gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-[120px]" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <div className="space-y-2 text-right">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="w-full gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-[120px]" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <div className="space-y-2 text-right">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }
  const { recentQQ, recentGuest } = data
  return (
    <div className="flex w-full flex-col gap-8 lg:flex-row">
      <div className="grid w-full gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {dashboardT('recent_quick_quotes')}
              </CardTitle>
              <CardDescription>{''}</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                router.push('/users/madeQuickQuotes')
              }}
            >
              {dashboardT('see_all')}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentQQ?.map((quickQuote, index) => (
                <div
                  key={quickQuote.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  onClick={() => {
                    router.push(
                      `/users/madeQuickQuotes/${quickQuote.isFrozen ? 'frozen' : 'dynamic'}/${quickQuote.id}`,
                    )
                  }}
                  role="button"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">#{index + 1}</Badge>
                    <div>
                      <p className="font-medium">{quickQuote.quickQuoteName}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(quickQuote.createdAt).toLocaleDateString()} •{' '}
                        {quickQuote.creatorName}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="w-full gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {dashboardT('recent_customers')}
              </CardTitle>
              <CardDescription>
                {dashboardT('recent_customers_description')}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                router.push('/users/organization-guests')
              }}
            >
              {dashboardT('see_all')}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentGuest.map(
                ({ firstName, lastName, consentedAt }, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">#{index + 1}</Badge>
                      <div>
                        <p className="font-medium">
                          {firstName ?? ''} {lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(consentedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

const FourthSection = () => {
  const dashboardT = useTranslations('users.dashboard')
  const { data, isLoading } = trpc.dashboard.getFourthSectionData.useQuery()
  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="mb-2 h-8 w-[80px]" />
                <Skeleton className="h-3 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }
  const { activeClientCount, averagePower, averagePrice, chartData } = data
  const chartConfig = {
    count: {
      label: dashboardT('quotes'),
      color: 'hsl(var(--primary))',
    },
    revenue: {
      label: dashboardT('revenue'),
      color: '#772f09ff',
    },
  } satisfies ChartConfig
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            {dashboardT('weekly_evolution')}
          </CardTitle>
          <CardDescription>
            {dashboardT('weekly_evolution_description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <AreaChart
              accessibilityLayer
              data={chartData}
              margin={{
                left: 12,
                right: 12,
              }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="week"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString('fr-FR', {
                    month: 'short',
                    day: 'numeric',
                  })
                }}
              />
              <YAxis yAxisId="count" orientation="left" allowDecimals={false} />
              <YAxis
                yAxisId="revenue"
                orientation="right"
                allowDecimals={false}
              />
              <defs>
                <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-revenue)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-revenue)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
                <linearGradient id="fillCount" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-count)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-count)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
              </defs>
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => {
                      const date = new Date(value)
                      return dashboardT('week_label', {
                        date: date.toLocaleDateString('fr-FR'),
                      })
                    }}
                    formatter={(value) => {
                      const isRevenue = (value as number) > 1000
                      return [
                        !isRevenue
                          ? value + ' '
                          : formatCurrency(
                              customRoundUnit(value as number, 2),
                            ) + ' ',
                        !isRevenue
                          ? dashboardT('quotes')
                          : dashboardT('revenue'),
                      ]
                    }}
                  />
                }
              />
              <Area
                yAxisId="count"
                dataKey="count"
                type="natural"
                fillOpacity={0.4}
                stroke="var(--color-count)"
                strokeWidth={2}
                fill='url("#fillCount")'
                stackId="a"
              />
              <Area
                yAxisId="revenue"
                dataKey="revenue"
                type="natural"
                fillOpacity={0.4}
                stroke="var(--color-revenue)"
                strokeWidth={2}
                fill='url("#fillRevenue")'
                stackId="b"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            {dashboardT('key_indicators')}
          </CardTitle>
          <CardDescription>
            {dashboardT('key_indicators_description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg bg-muted p-3">
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                {dashboardT('average_installation_size')}
              </span>
            </div>
            <Badge variant="outline">{averagePower} kW</Badge>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-muted p-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{dashboardT('average_price')}</span>
            </div>
            <Badge variant="outline">{formatCurrency(averagePrice)}</Badge>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-muted p-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{dashboardT('active_clients')}</span>
            </div>
            <Badge variant="outline" className="text-sm">
              {activeClientCount}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
