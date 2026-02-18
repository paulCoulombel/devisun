import {
  BuildDCCableCalculatorProps,
  ConstructorDCCableCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class DCCableCalculator extends CalculatorTemplate {
  pricePerMeter: number
  timePerString: number
  timePerMicro: number
  isMicroInverter: boolean
  panelCount: number

  private constructor({
    isMicroInverter,
    panelCount,
    pricePerMeterDCCable,
    timePerMicroDCCable,
    timePerStringDCCable,
  }: ConstructorDCCableCalculatorProps) {
    super()
    this.isMicroInverter = isMicroInverter
    this.panelCount = panelCount
    this.pricePerMeter = pricePerMeterDCCable
    this.timePerMicro = timePerMicroDCCable
    this.timePerString = timePerStringDCCable
  }

  public static async build({
    panelCount,
    isMicroInverter,
    pricePerMeterDCCable,
    timePerMicroDCCable,
    timePerStringDCCable,
  }: BuildDCCableCalculatorProps): Promise<DCCableCalculator> {
    const calculator = new DCCableCalculator({
      panelCount,
      isMicroInverter,
      pricePerMeterDCCable,
      timePerMicroDCCable,
      timePerStringDCCable,
    })
    return calculator
  }

  calculateEquipmentPrice(): number {
    // We put about 2 meters of cable per panel if we use normal inverters
    return this.isMicroInverter ? 0 : 2 * this.panelCount * this.pricePerMeter
  }

  calculateTimeSpentOnSite(): number {
    /*
      The spending time depends if they put microInverter or not : 
        -If yes, the time is the panel number * time spent per microInverter
        -If no, the time is the string number (about 17 panels per string) * time spent per string
    */
    const PANEL_NUMBER_PER_STRING = 20
    return this.isMicroInverter
      ? this.panelCount * this.timePerMicro
      : Math.ceil(this.panelCount / PANEL_NUMBER_PER_STRING) *
          this.timePerString
  }

  calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
