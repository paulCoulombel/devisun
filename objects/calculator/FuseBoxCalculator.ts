import { prisma } from '@/lib/prisma'
import {
  BuildFuseBoxCalculatorProps,
  ConstructorFuseBoxCalculatorProps,
  InitFuseBoxCalculatorProps,
} from '../type'
import { CalculatorTemplate } from './CalculatorTemplate'

export class FuseBoxCalculator extends CalculatorTemplate {
  connectedPrice: number
  timeOnSite?: number
  timeOnWorkShop?: number
  fuseBoxPrice?: number

  private constructor({
    totalPower,
    fuseBoxConnectedPrice,
  }: ConstructorFuseBoxCalculatorProps) {
    super()
    this.connectedPrice = fuseBoxConnectedPrice * totalPower
  }

  private async init({
    organizationId,
    totalPower,
  }: InitFuseBoxCalculatorProps) {
    const fuseBoxPrices = await prisma.fuseBoxVariablePrice.findFirst({
      where: {
        organizationId: organizationId,
        powerMax: {
          gte: totalPower,
        },
        powerMin: {
          lte: totalPower,
        },
      },
    })
    if (!fuseBoxPrices) throw new Error('Fuse Box Price not found')
    this.fuseBoxPrice = fuseBoxPrices.price
    this.timeOnSite = fuseBoxPrices.timeOnSite
    this.timeOnWorkShop = fuseBoxPrices.timeOnWorkShop
  }

  public static async build({
    totalPower,
    organizationId,
    fuseBoxConnectedPrice,
  }: BuildFuseBoxCalculatorProps) {
    const fuseBoxCalculator = new FuseBoxCalculator({
      totalPower,
      fuseBoxConnectedPrice,
    })
    await fuseBoxCalculator.init({ organizationId, totalPower })
    return fuseBoxCalculator
  }

  calculateEquipmentPrice(): number {
    /* The fuse box price is in 2 parts: 
      - A part proportional to the power
      - A part variable with threshold
    */
    if (!this.fuseBoxPrice) throw new Error('fuseBoxPrice is undefined')
    return this.connectedPrice + this.fuseBoxPrice
  }

  calculateTimeSpentOnSite(): number {
    if (!this.timeOnSite) throw new Error('Time on site is undefined')
    return this.timeOnSite
  }

  calculateTimeSpentOnWorkShop(): number {
    if (!this.timeOnWorkShop) throw new Error('Time on workshop is undefined')
    return this.timeOnWorkShop
  }
}
