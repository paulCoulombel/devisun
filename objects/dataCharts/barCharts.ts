import { MONTHS } from '@/objects/constants'
import {
  BuildBarChartsProps,
  ConstructorBarChartsProps,
  ConsumptionProduction,
  MonthlyTotalConsumptionProduction,
} from '../type'

export class BarChartsObject {
  monthlyTotalConsumptionProduction: MonthlyTotalConsumptionProduction

  private constructor({
    monthlyTotalConsumptionProduction,
  }: ConstructorBarChartsProps) {
    this.monthlyTotalConsumptionProduction = monthlyTotalConsumptionProduction
  }

  public static build({
    monthlyTotalConsumptionProduction,
  }: BuildBarChartsProps): BarChartsObject {
    const barCharts = new BarChartsObject({ monthlyTotalConsumptionProduction })
    return barCharts
  }

  /**
   * @brief Calculate the total electricity consumption and production for each month
   * @param consumptionProduction: array of the daily production and consumption electricity
   * @return monthlyTotalConsumptionProduction: the total electricity consumption and production for each month (in kWh)
   */
  public static getMonthlyTotalConsumptionProduction(
    consumptionProduction: ConsumptionProduction,
  ): MonthlyTotalConsumptionProduction {
    const monthlyTotalConsumptionProduction = MONTHS.map(
      (month, indexMonth) => {
        const consumptionProductionOfThatMonth = consumptionProduction.filter(
          (dailyConsumptionProduction) =>
            dailyConsumptionProduction.date.getMonth() === indexMonth,
        )
        const totalProductionOfThatMonth = consumptionProductionOfThatMonth
          .map(
            (hourlyConsumptionProduction) =>
              hourlyConsumptionProduction.production,
          )
          .reduce(
            (monthAcc, hourlyProduction) =>
              monthAcc +
              hourlyProduction.reduce(
                (dayAcc, productionOfOneHour) =>
                  dayAcc + productionOfOneHour / 1000, // Wh to kWh
                0,
              ),
            0,
          )
        const consumptionOfThatMonth = consumptionProductionOfThatMonth
          .map((hourlyConsumption) => hourlyConsumption.consumption)
          .reduce(
            (monthAcc, hourlyConsumption) =>
              monthAcc +
              hourlyConsumption.reduce(
                (dayAcc, consumptionForOneHour) =>
                  dayAcc + consumptionForOneHour / 1000, // Wh to kWh
                0,
              ),
            0,
          )

        return {
          month,
          consumption: consumptionOfThatMonth,
          production: totalProductionOfThatMonth,
        }
      },
    )
    return monthlyTotalConsumptionProduction
  }
}
