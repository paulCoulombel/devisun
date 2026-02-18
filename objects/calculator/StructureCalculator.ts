import {
  BuildStructureCalculatorProps,
  ConstructorStructureCalculatorProps,
  Structure,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class StructureCalculator extends CalculatorTemplate {
  panelCount: number
  isMicroInverter: boolean
  structure: Structure

  private constructor({
    panelCount,
    isMicroInverter,
    structure,
    totalPower,
  }: ConstructorStructureCalculatorProps) {
    super()
    this.panelCount = panelCount
    this.isMicroInverter = isMicroInverter
    this.structure = {
      label: structure.label,
      timePerMicro: structure.timePerMicro,
      timePerPanel: structure.timePerPanel,
      timePerInverter: structure.timePerInverter,
      price: structure.pricePerWc * totalPower * 1000,
      id: structure.id,
    }
  }

  public static async build({
    totalPower,
    panelCount,
    isMicroInverter,
    structure,
  }: BuildStructureCalculatorProps) {
    const calculator = new StructureCalculator({
      panelCount,
      isMicroInverter,
      structure,
      totalPower,
    })
    return calculator
  }

  calculateEquipmentPrice(): number {
    if (!this.structure) throw new Error('Structure is undefined')
    return this.structure.price
  }

  calculateTimeSpentOnSite(): number {
    /*
      If the installation is with isMicroInverter, the time =  panel number * time per micro (time of panel putting up is in the time of micro because it's done in the same time).
      If not: the time = panel number * time per panel + time of putting up an inverter
    */
    if (!this.structure) throw new Error('Structure is undefined')
    return this.isMicroInverter
      ? this.panelCount * this.structure.timePerMicro
      : this.panelCount * this.structure.timePerPanel +
          this.structure.timePerInverter
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
