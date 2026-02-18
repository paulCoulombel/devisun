import { prisma } from '@/lib/prisma'
import {
  BuildACCableCalculatorProps,
  ConstructorACCableCalculatorProps,
  InitACCableCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class ACCableCalculator extends CalculatorTemplate {
  cableDistance: number
  aluminumSection: number
  copperSection: number
  materialUsed?: string
  copperPrices?: {
    pricePerMeter: number
    timePerMeter: number
    sheathPricePerMeter: number
  }
  aluminumPrices?: {
    pricePerMeter: number
    timePerMeter: number
    sheathPricePerMeter: number
  }
  copperPrice?: number
  aluminumPrice?: number
  private constructor({
    totalPanelCount,
    cableDistance,
    isTriPhase,
    panelCurrent,
  }: ConstructorACCableCalculatorProps) {
    super()
    this.cableDistance = cableDistance

    const tension = isTriPhase ? 400 : 230
    const loss = (tension / 100) * 1.5 // loss of 1.5%
    const coefficient = isTriPhase ? Math.sqrt(3) : 2
    const COPPER_RESISTIVITY = 0.01724
    const ALUMINUM_RESISTIVITY = 0.0282

    const PANEL_NUMBER_PER_STRING = 20
    const current =
      Math.floor(totalPanelCount / PANEL_NUMBER_PER_STRING) * panelCurrent // in A, 20 panels per string

    this.copperSection =
      (COPPER_RESISTIVITY * coefficient * cableDistance * current) / loss
    this.aluminumSection =
      (ALUMINUM_RESISTIVITY * coefficient * cableDistance * current) / loss
  }

  private async init({ organizationId }: InitACCableCalculatorProps) {
    const dataCopper = await prisma.copperSectionsACCable.findFirst({
      where: {
        organizationId: organizationId,
        sectionMax: {
          gte: this.copperSection,
        },
        sectionMin: {
          lte: this.copperSection,
        },
      },
    })
    const dataAluminum = await prisma.aluminumSectionsACCable.findFirst({
      where: {
        organizationId: organizationId,
        sectionMax: {
          gte: this.aluminumSection,
        },
        sectionMin: {
          lte: this.aluminumSection,
        },
      },
    })
    if (!dataAluminum || !dataCopper)
      throw new Error('No AC Aluminum or copper cable found')
    this.copperPrices = {
      pricePerMeter: dataCopper.price,
      timePerMeter: dataCopper.timePerMeter,
      sheathPricePerMeter: dataCopper.sheathPricePerMeter,
    }
    this.aluminumPrices = {
      pricePerMeter: dataAluminum.price,
      timePerMeter: dataAluminum.timePerMeter,
      sheathPricePerMeter: dataAluminum.sheathPricePerMeter,
    }

    this.copperPrice =
      this.cableDistance *
      (this.copperPrices.pricePerMeter + this.copperPrices.sheathPricePerMeter)
    this.aluminumPrice =
      this.cableDistance *
      (this.aluminumPrices.pricePerMeter +
        this.aluminumPrices.sheathPricePerMeter)
    this.materialUsed =
      this.copperPrice < this.aluminumPrice ? 'copper' : 'Aluminum'
  }

  public static async build({
    totalPanelCount,
    cableDistance,
    organizationId,
    isTriPhase,
    panelCurrent,
  }: BuildACCableCalculatorProps): Promise<ACCableCalculator> {
    const calculator = new ACCableCalculator({
      totalPanelCount,
      cableDistance,
      isTriPhase,
      panelCurrent,
    })
    await calculator.init({ organizationId })
    return calculator
  }

  public calculateEquipmentPrice(): number {
    if (!this.copperPrice || !this.aluminumPrice)
      throw new Error('Copper or Aluminum price is undefined')
    return Math.min(this.copperPrice, this.aluminumPrice)
  }

  public calculateTimeSpentOnSite(): number {
    if (!this.materialUsed) throw new Error('Material used is undefined')
    if (this.materialUsed === 'copper') {
      if (!this.copperPrices) throw new Error('AC copper cable is undefined')
      return this.cableDistance * this.copperPrices.timePerMeter
    } else {
      if (!this.aluminumPrices)
        throw new Error('AC Aluminum cable is undefined')
      return this.cableDistance * this.aluminumPrices.timePerMeter
    }
  }

  public calculateTimeSpentOnWorkShop(): number {
    return 0
  }
}
