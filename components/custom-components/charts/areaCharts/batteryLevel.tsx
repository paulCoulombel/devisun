import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { format, setYear } from 'date-fns'
import { BatteryLevel } from '@/objects/type'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { useTranslations } from 'next-intl'

type AreaChartBatteryLevelProps = {
  batteryLevel: BatteryLevel
  batteryCapacityInkWh: number
  className?: string
}

export const AreaChartBatteryLevel: React.FC<AreaChartBatteryLevelProps> = ({
  batteryLevel,
  batteryCapacityInkWh,
  className,
}) => {
  batteryLevel.sort((a, b) => {
    // Put all the date at the same year to display from january to december
    const firstDate = setYear(new Date(a.date), 2022)
    const secondDate = setYear(new Date(b.date), 2022)
    return firstDate.getTime() - secondDate.getTime()
  })
  // Create the data for the area chart
  // The data is an array of objects with the date and the daily battery level
  const chartsT = useTranslations('users.quick_quote.charts')
  const areaChartData = batteryLevel.map(({ level, date }) => {
    return {
      date: format(date, 'yyyy-MM-dd'),
      batteryLevel: (level / batteryCapacityInkWh) * 100,
    }
  })

  const chartConfig = {
    batteryLevel: {
      label: chartsT('battery_level'),
      color: 'hsl(var(--chart-1))',
    },
  } satisfies ChartConfig

  return (
    <ChartContainer config={chartConfig} className={className}>
      <AreaChart accessibilityLayer data={areaChartData}>
        <CartesianGrid vertical={false} />
        <ChartLegend content={<ChartLegendContent />} />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => {
            const date = new Date(value)
            return date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })
          }}
          angle={-45}
        />
        <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
        <defs>
          <linearGradient id="fillBatteryLevel" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-batteryLevel)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-batteryLevel)"
              stopOpacity={0.1}
            />
          </linearGradient>
        </defs>
        <Area
          dataKey="batteryLevel"
          type="basis"
          stroke="var(--color-batteryLevel)"
          strokeWidth={1}
          dot={false}
          fill='url("#fillBatteryLevel")'
          fillOpacity={0.3}
        />
      </AreaChart>
    </ChartContainer>
  )
}
