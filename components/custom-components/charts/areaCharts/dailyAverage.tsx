import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { useTranslations } from 'next-intl'
import React from 'react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

type AreaChartConsumptionProductionFirstWeekProps = {
  consumption: number[]
  production: number[]
  firstWeekConsumption: number[][]
  month: string
  windowWidth: number
  isConsentGiven: boolean
}
type AverageConsumptionProduction = {
  hour: string
  production: number
  consumption?: number
  consumptionDay1?: number
  consumptionDay2?: number
  consumptionDay3?: number
  consumptionDay4?: number
  consumptionDay5?: number
  consumptionDay6?: number
  consumptionDay7?: number
}[]

export const AreaChartConsumptionProductionFirstWeek: React.FC<
  AreaChartConsumptionProductionFirstWeekProps
> = ({
  consumption,
  production,
  firstWeekConsumption,
  month,
  windowWidth,
  isConsentGiven,
}) => {
  const chartsT = useTranslations('users.quick_quote.charts')
  // Create the data for the area chart
  // The data is an array of objects with the hour,
  // the average daily consumption,
  // the average daily production,
  // and the daily consumption of the first week of the month
  const areaChartAverage: AverageConsumptionProduction = consumption.map(
    (_, indexHour) => {
      if (!isConsentGiven) {
        return {
          hour: `${indexHour}:00`,
          production: production[indexHour],
        }
      }
      return {
        hour: `${indexHour}:00`,
        consumption: consumption[indexHour],
        production: production[indexHour],
        consumptionDay1: firstWeekConsumption[0]
          ? firstWeekConsumption[0][indexHour]
          : undefined,
        consumptionDay2: firstWeekConsumption[1]
          ? firstWeekConsumption[1][indexHour]
          : undefined,
        consumptionDay3: firstWeekConsumption[2]
          ? firstWeekConsumption[2][indexHour]
          : undefined,
        consumptionDay4: firstWeekConsumption[3]
          ? firstWeekConsumption[3][indexHour]
          : undefined,
        consumptionDay5: firstWeekConsumption[4]
          ? firstWeekConsumption[4][indexHour]
          : undefined,
        consumptionDay6: firstWeekConsumption[5]
          ? firstWeekConsumption[5][indexHour]
          : undefined,
        consumptionDay7: firstWeekConsumption[6]
          ? firstWeekConsumption[6][indexHour]
          : undefined,
      }
    },
  )
  const FIRST_WEEK_DAYS_CURVE_COLOR = 'hsl(var(--chart-3) / 0.3)'
  // For the first week days curve, we want to display the same color as the first day and the same legend

  let chartConfig: ChartConfig
  if (isConsentGiven) {
    chartConfig = {
      production: {
        label: chartsT('average_production'),
        color: 'hsl(var(--chart-1))',
      },
      consumption: {
        label: chartsT('average_consumption'),
        color: 'hsl(var(--chart-2))',
      },
      consumptionDay1: {
        label: chartsT('first_week_consumptions'),
        color: FIRST_WEEK_DAYS_CURVE_COLOR,
      },
      consumptionDay2: {
        color: FIRST_WEEK_DAYS_CURVE_COLOR,
      },
      consumptionDay3: {
        color: FIRST_WEEK_DAYS_CURVE_COLOR,
      },
      consumptionDay4: {
        color: FIRST_WEEK_DAYS_CURVE_COLOR,
      },
      consumptionDay5: {
        color: FIRST_WEEK_DAYS_CURVE_COLOR,
      },
      consumptionDay6: {
        color: FIRST_WEEK_DAYS_CURVE_COLOR,
      },
      consumptionDay7: {
        color: FIRST_WEEK_DAYS_CURVE_COLOR,
      },
    } satisfies ChartConfig
  } else {
    chartConfig = {
      production: {
        label: chartsT('average_production'),
        color: 'hsl(var(--chart-1))',
      },
    } satisfies ChartConfig
  }

  return (
    <ChartContainer config={chartConfig} className="w-full">
      <AreaChart accessibilityLayer data={areaChartAverage} dataKey={month}>
        <CartesianGrid vertical={false} />
        {windowWidth > 500 && (
          <ChartLegend
            content={
              <ChartLegendContent
                excludedKeys={[
                  'consumptionDay2',
                  'consumptionDay3',
                  'consumptionDay4',
                  'consumptionDay5',
                  'consumptionDay6',
                  'consumptionDay7',
                ]}
              />
              // Needs custom content to not display all tne days of the first week
            }
          />
        )}
        <XAxis
          dataKey="hour"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => value.slice(0, 5)}
          angle={-45}
          padding={{ left: 0, right: 0 }}
        />
        <YAxis tickLine={false} axisLine={false} />
        <defs>
          <linearGradient id="fillConsumption" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-consumption)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-consumption)"
              stopOpacity={0.1}
            />
          </linearGradient>
          <linearGradient id="fillProduction" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-production)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-production)"
              stopOpacity={0.1}
            />
          </linearGradient>
        </defs>
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <Area
            key={`${month}ConsumptionDay${day}`}
            dataKey={`consumptionDay${day}`}
            type="basis"
            stroke="var(--color-consumptionDay1)"
            strokeWidth={2}
            dot={false}
            opacity={0.4}
            fillOpacity={0}
          />
        ))}
        <Area
          key={`${month}Consumption`}
          dataKey="consumption"
          type="basis"
          stroke="var(--color-consumption)"
          strokeWidth={4}
          dot={false}
          fill='url("#fillConsumption")'
          fillOpacity={0.3}
        />
        <Area
          key={`${month}Production`}
          dataKey="production"
          type="basis"
          stroke="var(--color-production)"
          strokeWidth={4}
          dot={false}
          fill='url("#fillProduction")'
          fillOpacity={0.3}
        />
      </AreaChart>
    </ChartContainer>
  )
}
