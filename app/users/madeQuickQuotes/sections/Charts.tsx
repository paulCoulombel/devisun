'use client'
import CollapsibleCard from '@/components/collapsible-card'
import { AreaChartBatteryLevel } from '@/components/custom-components/charts/areaCharts/batteryLevel'
import { AreaChartConsumptionProductionFirstWeek } from '@/components/custom-components/charts/areaCharts/dailyAverage'
import { BarChartTotalMonthlyProduction } from '@/components/custom-components/charts/barCharts/totalMonthlyProduction'
import { PieChartProportionBoughtProduced } from '@/components/custom-components/charts/pieChart/consumptionBoughtProduced'
import { PieChartProportionLostConsumed } from '@/components/custom-components/charts/pieChart/productionLostConsumed'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MONTHS } from '@/objects/constants'
import {
  BatteryLevel,
  ConsumptionProductionAverage,
  Month,
  MonthlyTotalConsumptionProduction,
  ProportionProductionConsumption,
} from '@/objects/type'
import clsx from 'clsx'
import { ChartColumn, Trash } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

type ConsumptionProductionChartsBaseProps = {
  consumptionProductionAverage: ConsumptionProductionAverage
  batteryLevel?: BatteryLevel
  batteryCapacityInkWh: number
  monthlyTotalConsumptionProduction: MonthlyTotalConsumptionProduction
  openedByDefault: boolean
  displayedMonths: Month[]
  setDisplayedMonths: (months: Month[]) => void
}
type ConsumptionProductionChartsProps =
  | (ConsumptionProductionChartsBaseProps & {
      isPriceDefined: true
      proportionProductionConsumed: ProportionProductionConsumption
      proportionConsumptionProduced: ProportionProductionConsumption
      proportionConsumptionBought: ProportionProductionConsumption
      proportionProductionLost: ProportionProductionConsumption
    })
  | (ConsumptionProductionChartsBaseProps & {
      isPriceDefined: false
    })

export function ChartsSection({
  consumptionProductionAverage,
  monthlyTotalConsumptionProduction,
  batteryLevel,
  batteryCapacityInkWh,
  openedByDefault,
  displayedMonths,
  setDisplayedMonths,
  ...proportions
}: ConsumptionProductionChartsProps) {
  const chartsT = useTranslations('users.quick_quote.charts')
  const [windowWidth, setWindowWidth] = useState<number>(window.innerWidth)
  const resizeListener = () => {
    setWindowWidth(window.innerWidth)
  }
  useEffect(() => {
    window.addEventListener('resize', resizeListener)
    return () => window.removeEventListener('resize', resizeListener)
  }, [])
  return (
    <CollapsibleCard
      cardTitle={chartsT('consumption_and_production')}
      icon={<ChartColumn className="h-8 w-8 flex-none" />}
      openedByDefault={openedByDefault}
      isEditable={false}
      className="page-break border-foreground/50"
    >
      <CardContent className="flex w-full flex-col justify-between gap-10 pt-10">
        {proportions.isPriceDefined && (
          <ProportionsSubSection
            proportionProductionConsumed={
              proportions.proportionProductionConsumed
            }
            proportionConsumptionProduced={
              proportions.proportionConsumptionProduced
            }
            proportionConsumptionBought={
              proportions.proportionConsumptionBought
            }
            proportionProductionLost={proportions.proportionProductionLost}
          />
        )}
        <MonthlyTotalProductionSubSection
          monthlyTotalProduction={monthlyTotalConsumptionProduction.map(
            ({ production, month }) => ({ production, month }),
          )}
          windowWidth={windowWidth}
        />
        {proportions.isPriceDefined &&
          batteryLevel &&
          batteryLevel.length != 0 && (
            <BatteryLevelChartsSubSection
              batteryLevel={batteryLevel}
              batteryCapacityInkWh={batteryCapacityInkWh}
            />
          )}
        <ConsumptionProductionAverageSubSection
          consumptionProductionAverage={consumptionProductionAverage}
          windowWidth={windowWidth}
          isConsentGiven={proportions.isPriceDefined}
          displayedMonths={displayedMonths}
          setDisplayedMonths={setDisplayedMonths}
        />
      </CardContent>
    </CollapsibleCard>
  )
}

function ProportionsSubSection({
  proportionProductionConsumed,
  proportionConsumptionProduced,
  proportionConsumptionBought,
  proportionProductionLost,
}: {
  proportionProductionConsumed: ProportionProductionConsumption
  proportionConsumptionProduced: ProportionProductionConsumption
  proportionConsumptionBought: ProportionProductionConsumption
  proportionProductionLost: ProportionProductionConsumption
}) {
  const chartsT = useTranslations('users.quick_quote.charts')

  let totalProportionProductionConsumed = 0
  let totalProportionConsumptionProduced = 0
  if (
    proportionConsumptionProduced.contractType == 'NoDifferentiation' &&
    proportionProductionConsumed.contractType == 'NoDifferentiation'
  ) {
    totalProportionProductionConsumed = proportionProductionConsumed.proportion
    totalProportionConsumptionProduced =
      proportionConsumptionProduced.proportion
  } else if (
    proportionConsumptionProduced.contractType == 'OffPeaks' &&
    proportionProductionConsumed.contractType == 'OffPeaks'
  ) {
    totalProportionProductionConsumed =
      proportionProductionConsumed.proportion.HC +
      proportionProductionConsumed.proportion.HP
    totalProportionConsumptionProduced =
      proportionConsumptionProduced.proportion.HC +
      proportionConsumptionProduced.proportion.HP
  } else if (
    proportionConsumptionProduced.contractType == 'OffPeaks2Seasons' &&
    proportionProductionConsumed.contractType == 'OffPeaks2Seasons'
  ) {
    totalProportionProductionConsumed =
      proportionProductionConsumed.proportion.HCB +
      proportionProductionConsumed.proportion.HPB +
      proportionProductionConsumed.proportion.HPH +
      proportionProductionConsumed.proportion.HCH
    totalProportionConsumptionProduced =
      proportionConsumptionProduced.proportion.HCB +
      proportionConsumptionProduced.proportion.HPB +
      proportionConsumptionProduced.proportion.HPH +
      proportionConsumptionProduced.proportion.HCH
  }
  return (
    <div className="avoid-break flex flex-wrap justify-evenly gap-4 overflow-x-auto">
      <Card className="w-[400px] overflow-x-auto print:w-[303px]">
        <CardHeader className="items-center pt-2">
          <CardTitle className="pt-4 text-center print:pt-2">
            {chartsT('electricity_produced')}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 pb-1 print:pb-0">
          <PieChartProportionLostConsumed
            proportionConsumed={proportionProductionConsumed}
            proportionLost={proportionProductionLost}
          />
        </CardContent>
        <CardFooter className="flex-col text-sm">
          <div className="mt-5 leading-none text-muted-foreground print:mt-2">
            {chartsT('description_pie_chart_produced', {
              percentage: totalProportionProductionConsumed.toFixed(2),
            })}
          </div>
        </CardFooter>
      </Card>
      <Card className="w-[400px] overflow-x-auto print:w-[303px]">
        <CardHeader className="items-center pt-2">
          <CardTitle className="pt-4 text-center print:pt-2">
            {chartsT('electricity_consumed')}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 pb-1 print:pb-0">
          <PieChartProportionBoughtProduced
            proportionProduced={proportionConsumptionProduced}
            proportionBought={proportionConsumptionBought}
          />
        </CardContent>
        <CardFooter className="flex-col gap-2 text-sm">
          <div className="mt-5 leading-none text-muted-foreground print:mt-2">
            {chartsT('description_pie_chart_consumed', {
              percentage: totalProportionConsumptionProduced.toFixed(2),
            })}
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}

function MonthlyTotalProductionSubSection({
  monthlyTotalProduction,
  windowWidth,
}: {
  monthlyTotalProduction: { month: Month; production: number }[]
  windowWidth: number
}) {
  const chartsT = useTranslations('users.quick_quote.charts')
  return (
    <div className="avoid-break mt-6 flex w-full flex-wrap justify-evenly overflow-x-auto">
      <Card className="w-full max-w-[750px] items-center">
        <CardHeader className="items-center pb-0 text-center">
          <CardTitle>{chartsT('monthly_production')}</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <BarChartTotalMonthlyProduction
            monthlyTotalProduction={monthlyTotalProduction}
            windowWidth={windowWidth}
          />
        </CardContent>
        <CardFooter className="flex-col gap-2 text-sm">
          <div className="mt-5 leading-none text-muted-foreground">
            {chartsT('total_production_description_beginning') +
              (
                monthlyTotalProduction.reduce(
                  (acc, { production }) => acc + production,
                  0,
                ) / 1000
              ) // Convert to MWh
                .toFixed(1) +
              chartsT('total_production_description_end')}
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}

function BatteryLevelChartsSubSection({
  batteryLevel,
  batteryCapacityInkWh,
}: {
  batteryLevel: BatteryLevel
  batteryCapacityInkWh: number
}) {
  const chartsT = useTranslations('users.quick_quote.charts')
  return (
    <div className="avoid-break w-full overflow-x-auto">
      <Card className="w-full min-w-[400px]">
        <CardHeader className="items-center pb-0 text-center">
          <CardTitle>{chartsT('annual_battery_level')}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4 flex-1 pb-0">
          <AreaChartBatteryLevel
            batteryLevel={batteryLevel}
            batteryCapacityInkWh={batteryCapacityInkWh}
            className={'mx-auto max-h-[300px] w-full'}
          />
        </CardContent>
      </Card>
    </div>
  )
}

function ConsumptionProductionAverageSubSection({
  consumptionProductionAverage,
  windowWidth,
  isConsentGiven,
  displayedMonths,
  setDisplayedMonths,
}: {
  displayedMonths: Month[]
  setDisplayedMonths: (months: Month[]) => void
  consumptionProductionAverage: ConsumptionProductionAverage
  windowWidth: number
  isConsentGiven: boolean
}) {
  const [currentlySelectedMonth, setCurrentlySelectedMonth] =
    useState<Month>('january')
  const chartsT = useTranslations('users.quick_quote.charts')
  const commonT = useTranslations('common')
  return (
    <div
      className={clsx(
        'flex flex-col items-center gap-4 border-t-2 pt-8',
        displayedMonths.length === 0 ? 'no-print' : '',
      )}
    >
      <h3 className="py-2 text-2xl font-semibold leading-none tracking-tight">
        {chartsT('consumption_production_average')}
      </h3>
      <div className="no-print flex items-center justify-center gap-2">
        <Select
          onValueChange={(value) => setCurrentlySelectedMonth(value as Month)}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MONTHS.filter((month) => !displayedMonths.includes(month)).map(
              (month) => (
                <SelectItem key={month} value={month}>
                  {commonT(month)}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
        <Button
          type="button"
          disabled={displayedMonths.includes(currentlySelectedMonth)}
          onClick={() => {
            if (!displayedMonths.includes(currentlySelectedMonth)) {
              setDisplayedMonths([...displayedMonths, currentlySelectedMonth])
            }
          }}
        >
          {chartsT('add_month')}
        </Button>
      </div>
      <div className="flex w-full flex-wrap justify-evenly gap-4 overflow-x-auto pb-4">
        {displayedMonths.map((monthWanted, index) => {
          const consumptionProduction = consumptionProductionAverage.find(
            ({ month }) => month === monthWanted,
          )
          if (!consumptionProduction) return null
          const { consumption, production, firstWeekConsumption } =
            consumptionProduction
          return (
            <Card className="w-[400px] pt-4" key={index}>
              <CardHeader className="relative items-center pt-2">
                <CardTitle className="m-0 p-0 text-lg">
                  {commonT(monthWanted)}
                </CardTitle>
                <Button
                  type="button"
                  className="absolute -top-2 right-4"
                  variant="destructive"
                  onClick={() => {
                    setDisplayedMonths(
                      displayedMonths.filter(
                        (displayedMonth) => displayedMonth !== monthWanted,
                      ),
                    )
                  }}
                >
                  <Trash className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="flex-1 pl-0">
                <AreaChartConsumptionProductionFirstWeek
                  consumption={consumption}
                  production={production}
                  firstWeekConsumption={firstWeekConsumption}
                  month={monthWanted}
                  windowWidth={windowWidth}
                  isConsentGiven={isConsentGiven}
                />
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
