import { BuildDataChartsProps, ConstructorDataChartsProps } from '../type'
import { AreaChartsObject } from './areaCharts'
import { BarChartsObject } from './barCharts'
import { PieChartsObject } from './pieChart'

export class DataChartsObject {
  pieCharts?: PieChartsObject
  areaCharts: AreaChartsObject
  barCharts: BarChartsObject

  private constructor({
    batteryCapacityInkWh,
    consumptionProductionAverage,
    monthlyTotalConsumptionProduction,
    batteryLevel,
    ...propsIsConsentGiven
  }: ConstructorDataChartsProps) {
    if (propsIsConsentGiven.isConsentGiven) {
      this.pieCharts = PieChartsObject.build({
        ...propsIsConsentGiven,
      })
    }
    this.areaCharts = AreaChartsObject.build({
      consumptionProductionAverage,
      batteryLevel,
      batteryCapacityInkWh,
    })
    this.barCharts = BarChartsObject.build({
      monthlyTotalConsumptionProduction,
    })
  }

  public static build({
    batteryCapacityInkWh,
    monthlyTotalConsumptionProduction,
    consumptionProductionAverage,
    batteryLevel,
    ...propsIsConsentGiven
  }: BuildDataChartsProps): DataChartsObject {
    const dataCharts = new DataChartsObject({
      batteryCapacityInkWh,
      monthlyTotalConsumptionProduction,
      consumptionProductionAverage,
      batteryLevel,
      ...propsIsConsentGiven,
    })
    return dataCharts
  }
}
