import {
  BuildWasteManagementCalculatorProps,
  ConstructorWasteManagementCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class WasteManagementCalculator extends CalculatorTemplate {
  wasteManagementPrice: number

  private constructor({
    wasteManagementPrice,
  }: ConstructorWasteManagementCalculatorProps) {
    super()
    this.wasteManagementPrice = wasteManagementPrice
  }

  public static async build({
    wasteManagementPrice,
  }: BuildWasteManagementCalculatorProps) {
    const wasteManagementCalculator = new WasteManagementCalculator({
      wasteManagementPrice,
    })
    return wasteManagementCalculator
  }

  calculateEquipmentPrice(): number {
    return this.wasteManagementPrice
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
