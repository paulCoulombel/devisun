import {
  BuildSitePreparationCalculatorProps,
  ConstructorSitePreparationCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class SitePreparationCalculator extends CalculatorTemplate {
  sitePreparationPrice: number

  private constructor({
    sitePreparationPrice,
  }: ConstructorSitePreparationCalculatorProps) {
    super()
    this.sitePreparationPrice = sitePreparationPrice
  }

  public static async build({
    sitePreparationPrice,
  }: BuildSitePreparationCalculatorProps) {
    const sitePreparationCalculator = new SitePreparationCalculator({
      sitePreparationPrice,
    })
    return sitePreparationCalculator
  }

  calculateEquipmentPrice(): number {
    return this.sitePreparationPrice
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
