import {
  BuildImplementationCalculatorProps,
  ConstructorImplementationCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class ImplementationCalculator extends CalculatorTemplate {
  implementationPrice: number

  private constructor({
    implementationPrice,
  }: ConstructorImplementationCalculatorProps) {
    super()
    this.implementationPrice = implementationPrice
  }

  public static async build({
    implementationPrice,
  }: BuildImplementationCalculatorProps) {
    const implementationCalculator = new ImplementationCalculator({
      implementationPrice,
    })
    return implementationCalculator
  }

  calculateEquipmentPrice(): number {
    return this.implementationPrice
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
