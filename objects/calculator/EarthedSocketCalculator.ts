import {
  BuildEarthedSocketCalculatorProps,
  ConstructorEarthedSocketCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class EarthedSocketCalculator extends CalculatorTemplate {
  earthedSocketPrice: number

  private constructor({
    earthedSocketPrice,
  }: ConstructorEarthedSocketCalculatorProps) {
    super()
    this.earthedSocketPrice = earthedSocketPrice
  }

  public static async build({
    earthedSocketPrice,
  }: BuildEarthedSocketCalculatorProps) {
    const calculator = new EarthedSocketCalculator({ earthedSocketPrice })
    return calculator
  }

  calculateEquipmentPrice(): number {
    return this.earthedSocketPrice
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
