import {
  BuildGroundBondCalculatorProps,
  ConstructorGroundBondCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class GroundBondCalculator extends CalculatorTemplate {
  groundBondPrice: number

  private constructor({
    panelCount,
    groundBondPricePerPanel,
  }: ConstructorGroundBondCalculatorProps) {
    super()
    this.groundBondPrice = groundBondPricePerPanel * panelCount
  }

  public static async build({
    panelCount,
    groundBondPricePerPanel,
  }: BuildGroundBondCalculatorProps) {
    const calculator = new GroundBondCalculator({
      panelCount,
      groundBondPricePerPanel,
    })
    return calculator
  }

  calculateEquipmentPrice(): number {
    return this.groundBondPrice
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
