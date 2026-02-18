import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { Tuple } from '@/type-helpers'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'

export type ChartNoLoanProps = {
  cumulativeIncome: Tuple<240, number>
  className?: string
  textLegend: string
}

export const RentabilityAreaChart: React.FC<ChartNoLoanProps> = ({
  cumulativeIncome,
  textLegend,
  ...props
}) => {
  // Create the data for the area chart
  const areaChartData = cumulativeIncome.map((income, index) => {
    return {
      year: index / 12,
      cumulativeIncome: income,
    }
  })

  const chartConfig = {
    cumulativeIncome: {
      label: textLegend,
      color: 'hsl(var(--chart-1))',
    },
  } satisfies ChartConfig

  const thisYear = new Date().getFullYear()

  return (
    <ChartContainer config={chartConfig} {...props}>
      <AreaChart accessibilityLayer data={areaChartData}>
        <CartesianGrid vertical={false} />
        <ChartLegend content={<ChartLegendContent />} />
        <XAxis
          dataKey="year"
          axisLine={false}
          type="number"
          ticks={[...Array(20)].map((_, i) => i + 1)}
          tickMargin={10}
          tickFormatter={(value) => (thisYear + value).toString()}
          angle={-45}
        />
        <YAxis tickLine={false} axisLine={false} tickMargin={8} />
        <defs>
          <linearGradient id="fillCumulativeIncome" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-cumulativeIncome)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-cumulativeIncome)"
              stopOpacity={0.1}
            />
          </linearGradient>
        </defs>
        <Area
          dataKey="cumulativeIncome"
          type="basis"
          stroke="var(--color-cumulativeIncome)"
          strokeWidth={1}
          dot={false}
          fill='url("#fillCumulativeIncome")'
          fillOpacity={0.3}
        />
        <ReferenceLine
          y={0}
          stroke="white"
          strokeDasharray="1 3"
          opacity={0.5}
        />
      </AreaChart>
    </ChartContainer>
  )
}
