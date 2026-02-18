import {
  BuildSecurityCalculatorProps,
  ConstructorSecurityCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class SecurityCalculator extends CalculatorTemplate {
  securityPrice: number

  constructor({
    totalPower,
    securityPricePerkWc,
  }: ConstructorSecurityCalculatorProps) {
    super()
    this.securityPrice = securityPricePerkWc * totalPower
  }

  public static async build({
    totalPower,
    securityPricePerkWc,
  }: BuildSecurityCalculatorProps) {
    const securityCalculator = new SecurityCalculator({
      totalPower,
      securityPricePerkWc,
    })
    return securityCalculator
  }

  calculateEquipmentPrice(): number {
    return this.securityPrice
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
