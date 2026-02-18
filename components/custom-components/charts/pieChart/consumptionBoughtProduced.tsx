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
      proportionProducedHPH: chartsT('peak_time_winter'),
      proportionProducedHCH: chartsT('off_peak_winter'),
      proportionProducedHPB: chartsT('peak_time_summer'),
      proportionProducedHCB: chartsT('off_peak_summer'),
      proportionBoughtHPH: chartsT('peak_time_winter'),
      proportionBoughtHCH: chartsT('off_peak_winter'),
      proportionBoughtHPB: chartsT('peak_time_summer'),
      proportionBoughtHCB: chartsT('off_peak_summer'),
      proportionProducedHP: chartsT('peak_time'),
      proportionProducedHC: chartsT('off_peak_time'),
      proportionBoughtHP: chartsT('peak_time'),
      proportionBoughtHC: chartsT('off_peak_time'),
      proportionBought: chartsT('resell'),
      proportionProduced: chartsT('produced'),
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

export const PieChartProportionBoughtProduced = ({
  proportionProduced,
  proportionBought,
}: {
  proportionProduced: ProportionProductionConsumption
  proportionBought: ProportionProductionConsumption
}) => {
  if (
    proportionProduced.contractType === 'NoDifferentiation' &&
    proportionBought.contractType === 'NoDifferentiation'
  ) {
    // If there are no off-peak hours, we can show a simplified chart
    return PieChartProportionBoughtProducedNoDifferentiation(
      proportionProduced.proportion,
      proportionBought.proportion,
    )
  } else if (
    proportionProduced.contractType === 'OffPeaks' &&
    proportionBought.contractType === 'OffPeaks'
  ) {
    return PieChartProportionBoughtProducedWithOffPeak(
      proportionProduced.proportion,
      proportionBought.proportion,
    )
  } else if (
    proportionProduced.contractType === 'OffPeaks2Seasons' &&
    proportionBought.contractType === 'OffPeaks2Seasons'
  ) {
    return PieChartProportionBoughtProducedWithOffPeakAnd2Seasons(
      proportionProduced.proportion,
      proportionBought.proportion,
    )
  }
}
const PieChartProportionBoughtProducedNoDifferentiation = (
  proportionProduced: number,
  proportionBought: number,
) => {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const chartsT = useTranslations('users.quick_quote.charts')
  // Create the data for the pie chart
  const pieChartData: PieChartData = [
    {
      percentageType: 'proportionProduced',
      percentage: proportionProduced,
      fill: 'var(--color-proportionProduced)',
    },
    {
      percentageType: 'proportionBought',
      percentage: proportionBought,
      fill: 'var(--color-proportionBought)',
    },
  ]
  const pieChartConfig = {
    percentage: {
      label: chartsT('percentage'),
    },
    proportionProduced: {
      label: chartsT('produced'),
      color: 'hsl(47.9 95.8% 48%)',
    },
    proportionBought: {
      label: chartsT('bought'),
      color: isDark ? 'hsl(0 0% 55%)' : 'hsl(358 100% 14%)',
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
          content={<ChartLegendContent nameKey="percentageType" />}
          className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
        />
      </PieChart>
    </ChartContainer>
  )
}

const PieChartProportionBoughtProducedWithOffPeak = (
  proportionProduced: {
    HC: number
    HP: number
  },
  proportionBought: {
    HC: number
    HP: number
  },
) => {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const chartsT = useTranslations('users.quick_quote.charts')
  // Create the data for the pie chart
  const pieChartData: PieChartData = [
    {
      percentageType: 'proportionProducedHC',
      percentage: proportionProduced.HC,
      fill: 'var(--color-proportionProducedHC)',
    },
    {
      percentageType: 'proportionProducedHP',
      percentage: proportionProduced.HP,
      fill: 'var(--color-proportionProducedHP)',
    },
    {
      percentageType: 'proportionBoughtHC',
      percentage: proportionBought.HC,
      fill: 'var(--color-proportionBoughtHC)',
    },
    {
      percentageType: 'proportionBoughtHP',
      percentage: proportionBought.HP,
      fill: 'var(--color-proportionBoughtHP)',
    },
  ]
  const pieChartConfig = {
    percentage: {
      label: chartsT('percentage'),
    },
    proportionProducedHC: {
      color: 'hsl(47.9 95.8% 45%)',
    },
    proportionProducedHP: {
      label: chartsT('produced'),
      color: 'hsl(47.9 95.8% 48%)',
    },
    proportionBoughtHC: {
      color: isDark ? 'hsl(0, 0%, 55%)' : 'hsl(358 100% 14%)',
    },
    proportionBoughtHP: {
      label: chartsT('bought'),
      color: isDark ? 'hsl(0, 0%, 65%)' : 'hsl(358 100% 21%)',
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
              excludedKeys={['proportionProducedHC', 'proportionBoughtHC']}
            />
          }
          className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
        />
      </PieChart>
    </ChartContainer>
  )
}

const PieChartProportionBoughtProducedWithOffPeakAnd2Seasons = (
  proportionProduced: {
    HCB: number
    HCH: number
    HPB: number
    HPH: number
  },
  proportionBought: {
    HCB: number
    HCH: number
    HPB: number
    HPH: number
  },
) => {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const chartsT = useTranslations('users.quick_quote.charts')
  // Create the data for the pie chart
  const pieChartData: PieChartData = [
    {
      percentageType: 'proportionProducedHCB',
      percentage: proportionProduced.HCB,
      fill: 'var(--color-proportionProducedHCB)',
    },
    {
      percentageType: 'proportionProducedHCH',
      percentage: proportionProduced.HCH,
      fill: 'var(--color-proportionProducedHCH)',
    },
    {
      percentageType: 'proportionProducedHPB',
      percentage: proportionProduced.HPB,
      fill: 'var(--color-proportionProducedHPB)',
    },
    {
      percentageType: 'proportionProducedHPH',
      percentage: proportionProduced.HPH,
      fill: 'var(--color-proportionProducedHPH)',
    },
    {
      percentageType: 'proportionBoughtHCB',
      percentage: proportionBought.HCB,
      fill: 'var(--color-proportionBoughtHCB)',
    },
    {
      percentageType: 'proportionBoughtHCH',
      percentage: proportionBought.HCH,
      fill: 'var(--color-proportionBoughtHCH)',
    },
    {
      percentageType: 'proportionBoughtHPB',
      percentage: proportionBought.HPB,
      fill: 'var(--color-proportionBoughtHPB)',
    },
    {
      percentageType: 'proportionBoughtHPH',
      percentage: proportionBought.HPH,
      fill: 'var(--color-proportionBoughtHPH)',
    },
  ]
  const pieChartConfig = {
    percentage: {
      label: chartsT('percentage'),
    },
    proportionProducedHCB: {
      color: 'hsl(47.9 95.8% 54%)',
    },
    proportionProducedHCH: {
      color: 'hsl(47.9 95.8% 51%)',
    },
    proportionProducedHPB: {
      color: 'hsl(47.9 95.8% 48%)',
    },
    proportionProducedHPH: {
      label: chartsT('produced'),
      color: 'hsl(47.9 95.8% 45%)',
    },
    proportionBoughtHPB: {
      color: isDark ? 'hsl(0, 0%, 55%)' : 'hsl(358 100% 14%)',
    },
    proportionBoughtHPH: {
      label: chartsT('bought'),
      color: isDark ? 'hsl(0 0% 45%)' : 'hsl(358 100% 7%)',
    },
    proportionBoughtHCB: {
      color: isDark ? 'hsl(0, 0%, 75%)' : 'hsl(358 100% 25%)',
    },
    proportionBoughtHCH: {
      color: isDark ? 'hsl(0, 0%, 65%)' : 'hsl(358 100% 21%)',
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
                'proportionProducedHCB',
                'proportionProducedHCH',
                'proportionProducedHPB',
                'proportionBoughtHCB',
                'proportionBoughtHCH',
                'proportionBoughtHPB',
              ]}
            />
          }
          className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
        />
      </PieChart>
    </ChartContainer>
  )
}
