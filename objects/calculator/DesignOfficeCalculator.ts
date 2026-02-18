import {
  BuildDesignOfficeCalculatorProps,
  ConstructorDesignOfficeCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class DesignOfficeCalculator extends CalculatorTemplate {
  designOfficePrice: number

  private constructor({
    designOfficePrice,
  }: ConstructorDesignOfficeCalculatorProps) {
    super()
    this.designOfficePrice = designOfficePrice
  }

  public static async build({
    designOfficePrice,
  }: BuildDesignOfficeCalculatorProps) {
    const designOfficeCalculator = new DesignOfficeCalculator({
      designOfficePrice,
    })
    return designOfficeCalculator
  }

  calculateEquipmentPrice(): number {
    return this.designOfficePrice
  }

  calculateTimeSpentOnSite(): number {
    return 0
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
