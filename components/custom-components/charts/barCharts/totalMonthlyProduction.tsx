import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { customRoundFloat } from '@/lib/utils/formatters'
import { Month } from '@/objects/type'
import { useTranslations } from 'next-intl'
import React from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from 'recharts'

export const BarChartTotalMonthlyProduction: React.FC<{
  monthlyTotalProduction: { month: Month; production: number }[]
  windowWidth: number
}> = ({ monthlyTotalProduction, windowWidth }) => {
  const chartsT = useTranslations('users.quick_quote.charts')
  // Create the data for the bar chart
  const barChartData = monthlyTotalProduction.map(
    (totalConsumptionProduction) => ({
      month: totalConsumptionProduction.month,
      production: customRoundFloat(totalConsumptionProduction.production, 2),
    }),
  )

  const chartConfig = {
    production: {
      label: chartsT('total_production'),
      color: 'hsl(var(--chart-1))', // Configurable in global CSS
    },
  } satisfies ChartConfig

  return (
    <ChartContainer config={chartConfig} className="w-full">
      <BarChart accessibilityLayer data={barChartData} margin={{ top: 25 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={8}
          axisLine={false}
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <ChartLegend content={<ChartLegendContent />} />
        {windowWidth <= 600 && (
          <ChartTooltip
            content={<ChartTooltipContent nameKey="production" hideLabel />}
            formatter={(value: number) => `${value.toFixed(0)} kWh`}
          />
        )}
        <Bar dataKey="production" fill="var(--color-production)" radius={4}>
          {windowWidth > 600 && (
            <LabelList
              position="top"
              offset={8}
              className="fill-foreground"
              fontSize={12}
              formatter={(value: number) => `${value.toFixed(0)} kWh`}
            />
          )}
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
