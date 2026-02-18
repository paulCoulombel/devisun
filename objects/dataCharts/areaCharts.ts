import { MONTHS } from '@/objects/constants'
import {
  BatteryLevel,
  BuildAreaChartsProps,
  ConstructorAreaChartsProps,
  ConsumptionProduction,
  ConsumptionProductionAverage,
} from '../type'

export class AreaChartsObject {
  consumptionProductionAverage: ConsumptionProductionAverage
  batteryLevel?: BatteryLevel
  batteryCapacityInkWh: number

  private constructor({
    consumptionProductionAverage,
    batteryLevel,
    batteryCapacityInkWh,
  }: ConstructorAreaChartsProps) {
    this.consumptionProductionAverage = consumptionProductionAverage
    this.batteryLevel = batteryLevel
    this.batteryCapacityInkWh = batteryCapacityInkWh
  }

  public static build({
    consumptionProductionAverage,
    batteryCapacityInkWh,
    batteryLevel,
  }: BuildAreaChartsProps): AreaChartsObject {
    const areaCharts = new AreaChartsObject({
      consumptionProductionAverage,
      batteryLevel,
      batteryCapacityInkWh,
    })
    return areaCharts
  }

  /**
   * @brief Calculate the average of electricity consumption and production for each hour of the day
   * @param consumptionProduction : array of the daily production and consumption electricity
   * @return consumptionProductionAverage: for each month, the average of electricity consumption and production for each hour of the day
   * @example output = {month: 'january', consumption: [180, 156, 80, ..., 200], production: [0, 0, 0, 58, ..., 0]}
   * in january, the user consumes 180 Wh at 00:00, 156 Wh at 01:00, 80 Wh at 02:00, ..., 200 Wh at 23:00
   * the user (future installation) produces 0 Wh at 00:00, 0 Wh at 01:00, 0 Wh at 02:00, 58 Wh at 03:00, ..., 0 Wh at 23:00
   */
  public static computeAverageConsumptionProduction(
    consumptionProduction: ConsumptionProduction,
  ): ConsumptionProductionAverage {
    const consumptionProductionAverage = MONTHS.map((month, indexMonth) => {
      const consumptionProductionOfThatMonth = consumptionProduction.filter(
        (consumptionProduction) =>
          consumptionProduction.date.getMonth() === indexMonth,
      )

      const numberOfDays = consumptionProductionOfThatMonth.length
      if (numberOfDays === 0) return

      // Mean for each hour of the day
      const hourlyAverageProduction: number[] = []
      const hourlyAverageConsumption: number[] = []
      for (let hour = 0; hour < 24; hour++) {
        hourlyAverageConsumption.push(
          consumptionProductionOfThatMonth
            .map(
              (dailyConsumptionProduction) =>
                dailyConsumptionProduction.consumption[hour],
            )
            .reduce((acc, consumption) => acc + consumption, 0) / numberOfDays,
        )
        hourlyAverageProduction.push(
          consumptionProductionOfThatMonth
            .map((dailyConsumptionProduction) => {
              return dailyConsumptionProduction.production[hour]
            })
            .reduce((acc, production) => acc + production, 0) / numberOfDays,
        )
      }
      return {
        month,
        consumption: hourlyAverageConsumption,
        production: hourlyAverageProduction,
        firstWeekConsumption: consumptionProductionOfThatMonth
          .sort((a, b) => a.date.getTime() - b.date.getTime())
          .map((consumptionProduction) => consumptionProduction.consumption)
          .slice(0, 7),
      }
    })
    return consumptionProductionAverage.filter(
      (consumptionProductionAverage) => !!consumptionProductionAverage,
    )
  }
}
