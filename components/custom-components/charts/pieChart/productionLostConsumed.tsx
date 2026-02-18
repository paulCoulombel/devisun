import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
} from '@/components/ui/chart'
import { ProportionProductionConsumption } from '@/objects/type'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { Pie, PieChart } from 'recharts'

type PieChartData = {
  percentageType: string
  percentage: number
  fill: string
}[]
const CustomTooltipContent = ({ active, payload }: any) => {
  const chartsT = useTranslations('users.quick_quote.charts')
  if (active && payload && payload.length) {
    const data = payload[0].payload
    const percentageType = data.percentageType
    const percentage = data.percentage

    const nameOptions = {
      proportionConsumedHPH: chartsT('peak_time_winter'),
      proportionConsumedHCH: chartsT('off_peak_winter'),
      proportionConsumedHPB: chartsT('peak_time_summer'),
      proportionConsumedHCB: chartsT('off_peak_summer'),
      proportionLostHPH: chartsT('peak_time_winter'),
      proportionLostHCH: chartsT('off_peak_winter'),
      proportionLostHPB: chartsT('peak_time_summer'),
      proportionLostHCB: chartsT('off_peak_summer'),
      proportionConsumedHP: chartsT('peak_time'),
      proportionConsumedHC: chartsT('off_peak_time'),
      proportionLostHP: chartsT('peak_time'),
      proportionLostHC: chartsT('off_peak_time'),
      proportionLost: chartsT('resell'),
      proportionConsumed: chartsT('consumed'),
    }
    const displayName =
      nameOptions[percentageType as keyof typeof nameOptions] || percentageType
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col">
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {displayName}
            </span>
            <span className="font-bold text-muted-foreground">
              {percentage.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>
    )
  }
  return null
}

export const PieChartProportionLostConsumed = ({
  proportionConsumed,
  proportionLost,
}: {
  proportionConsumed: ProportionProductionConsumption
  proportionLost: ProportionProductionConsumption
}) => {
  if (
    proportionConsumed.contractType === 'NoDifferentiation' &&
    proportionLost.contractType === 'NoDifferentiation'
  ) {
    // If there are no off-peak hours, we can show a simplified chart
    return PieChartProportionLostConsumedNoDifferentiation(
      proportionLost.proportion,
      proportionConsumed.proportion,
    )
  } else if (
    proportionConsumed.contractType === 'OffPeaks' &&
    proportionLost.contractType === 'OffPeaks'
  ) {
    return PieChartProportionLostConsumedWithOffPeak(
      proportionLost.proportion,
      proportionConsumed.proportion,
    )
  } else if (
    proportionConsumed.contractType === 'OffPeaks2Seasons' &&
    proportionLost.contractType === 'OffPeaks2Seasons'
  ) {
    return PieChartProportionLostConsumedWithOffPeakAnd2Seasons(
      proportionLost.proportion,
      proportionConsumed.proportion,
    )
  }
}

const PieChartProportionLostConsumedNoDifferentiation = (
  proportionLost: number,
  proportionConsumed: number,
) => {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const chartsT = useTranslations('users.quick_quote.charts')
  // Create the data for the pie chart
  const pieChartData: PieChartData = [
    {
      percentageType: 'proportionConsumed',
      percentage: proportionConsumed,
      fill: 'var(--color-proportionConsumed)',
    },
    {
      percentageType: 'proportionLost',
      percentage: proportionLost,
      fill: 'var(--color-proportionLost)',
    },
  ]
  const pieChartConfig = {
    percentage: {
      label: chartsT('percentage'),
    },
    proportionConsumed: {
      label: chartsT('consumed'),
      color: 'hsl(47.9 95.8% 45%)',
    },
    proportionLost: {
      label: chartsT('resell'),
      color: isDark ? 'hsl(0 0% 45%)' : 'hsl(358 100% 7%)',
    },
  } satisfies ChartConfig
  return (
    <ChartContainer
      config={pieChartConfig}
      className="mx-auto aspect-square max-h-[250px] w-full print:flex print:flex-col print:justify-center"
    >
      <PieChart>
        <ChartTooltip content={<CustomTooltipContent />} />
        <Pie data={pieChartData} dataKey="percentage" labelLine={false}></Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey="percentageType" />}
          className="flex -translate-y-2 flex-wrap gap-2 print:self-center"
        />
      </PieChart>
    </ChartContainer>
  )
}

const PieChartProportionLostConsumedWithOffPeak = (
  proportionLost: {
    HP: number
    HC: number
  },
  proportionConsumed: {
    HP: number
    HC: number
  },
) => {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const chartsT = useTranslations('users.quick_quote.charts')
  // Create the data for the pie chart
  const pieChartData: PieChartData = [
    {
      percentageType: 'proportionConsumedHP',
      percentage: proportionConsumed.HP,
      fill: 'var(--color-proportionConsumedHP)',
    },
    {
      percentageType: 'proportionConsumedHC',
      percentage: proportionConsumed.HC,
      fill: 'var(--color-proportionConsumedHC)',
    },
    {
      percentageType: 'proportionLost',
      percentage: proportionLost.HP + proportionLost.HC,
      fill: 'var(--color-proportionLost)',
    },
  ]
  const pieChartConfig = {
    percentage: {
      label: chartsT('percentage'),
    },
    proportionConsumedHP: {
      label: chartsT('consumed'),
      color: 'hsl(47.9 95.8% 45%)',
    },
    proportionConsumedHC: {
      color: 'hsl(47.9 95.8% 48%)',
    },
    proportionLost: {
      label: chartsT('resell'),
      color: isDark ? 'hsl(0 0% 45%)' : 'hsl(358 100% 7%)',
    },
  } satisfies ChartConfig
  return (
    <ChartContainer
      config={pieChartConfig}
      className="mx-auto aspect-square max-h-[250px] w-full"
    >
      <PieChart>
        <ChartTooltip content={<CustomTooltipContent />} />
        <Pie data={pieChartData} dataKey="percentage" labelLine={false}></Pie>
        <ChartLegend
          content={
            <ChartLegendContent
              nameKey="percentageType"
              excludedKeys={['proportionConsumedHC']}
            />
          }
          className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
        />
      </PieChart>
    </ChartContainer>
  )
}

const PieChartProportionLostConsumedWithOffPeakAnd2Seasons = (
  proportionLost: {
    HPH: number
    HCH: number
    HPB: number
    HCB: number
  },
  proportionConsumed: {
    HPH: number
    HCH: number
    HPB: number
    HCB: number
  },
) => {
  const chartsT = useTranslations('users.quick_quote.charts')
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  // Create the data for the pie chart
  const pieChartData: PieChartData = [
    {
      percentageType: 'proportionConsumedHPH',
      percentage: proportionConsumed.HPH,
      fill: 'var(--color-proportionConsumedHPH)',
    },
    {
      percentageType: 'proportionConsumedHCH',
      percentage: proportionConsumed.HCH,
      fill: 'var(--color-proportionConsumedHCH)',
    },
    {
      percentageType: 'proportionConsumedHPB',
      percentage: proportionConsumed.HPB,
      fill: 'var(--color-proportionConsumedHPB)',
    },
    {
      percentageType: 'proportionConsumedHCB',
      percentage: proportionConsumed.HCB,
      fill: 'var(--color-proportionConsumedHCB)',
    },
    {
      percentageType: 'proportionLost',
      percentage:
        // Sum of all lost proportions to have a single "resell" category
        // (no differentiation between seasons and peak/off-peak in resell)
        proportionLost.HPH +
        proportionLost.HCH +
        proportionLost.HPB +
        proportionLost.HCB,
      fill: 'var(--color-proportionLost)',
    },
  ]
  const pieChartConfig = {
    percentage: {
      label: chartsT('percentage'),
    },
    proportionConsumedHPH: {
      label: chartsT('consumed'),
      color: 'hsl(47.9 95.8% 45%)',
    },
    proportionConsumedHCH: {
      color: 'hsl(47.9 95.8% 51%)',
    },
    proportionConsumedHPB: {
      color: 'hsl(47.9 95.8% 48%)',
    },
    proportionConsumedHCB: {
      color: 'hsl(47.9 95.8% 54%)',
    },
    proportionLost: {
      label: chartsT('resell'),
      color: isDark ? 'hsl(0 0% 45%)' : 'hsl(358 100% 7%)',
    },
  } satisfies ChartConfig

  return (
    <ChartContainer
      config={pieChartConfig}
      className="mx-auto aspect-square max-h-[250px] w-full"
    >
      <PieChart>
        <ChartTooltip content={<CustomTooltipContent />} />
        <Pie data={pieChartData} dataKey="percentage" labelLine={false}></Pie>
        <ChartLegend
          content={
            <ChartLegendContent
              nameKey="percentageType"
              excludedKeys={[
                'proportionConsumedHPB',
                'proportionConsumedHCB',
                'proportionConsumedHCH',
              ]}
            />
          }
          className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
        />
      </PieChart>
    </ChartContainer>
  )
}
