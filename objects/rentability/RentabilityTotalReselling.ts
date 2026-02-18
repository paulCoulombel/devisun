import { prisma } from '@/lib/prisma'
import { Tuple } from '@/type-helpers'
import {
  BuildTotalResellingProps,
  ConstructorTotalResellingProps,
  InitTotalResellingProps,
} from '../type'
import { Rentability } from './Rentability'

export class RentabilityTotalReselling extends Rentability {
  electricityResellPricePerkWh?: number

  private constructor({
    totalPrice,
    annualProduction,
    bankLoan,
  }: ConstructorTotalResellingProps) {
    super({
      totalPrice,
      annualProduction,
      bankLoan,
    })
  }

  private async init({ totalPower }: InitTotalResellingProps) {
    const electricitySellPrice = await prisma.rentability.findFirst({
      where: {
        powerMax: {
          gte: totalPower,
        },
        powerMin: {
          lte: totalPower,
        },
      },
      select: {
        electricityResellPricePerkWhForTotalResellingRentability: true,
      },
    })
    if (!electricitySellPrice) throw new Error('No electricitySellPrice found')
    this.electricityResellPricePerkWh =
      electricitySellPrice.electricityResellPricePerkWhForTotalResellingRentability

    const stateSubsidiesPerKwc = await prisma.stateSubsidies.findFirst({
      where: {
        powerMax: {
          gte: totalPower,
        },
        powerMin: {
          lte: totalPower,
        },
      },
      select: {
        stateSubsidiesTotalReselling: true,
      },
    })
    if (!stateSubsidiesPerKwc) throw new Error('No stateSubsidies found')
    this.stateSubsidies =
      stateSubsidiesPerKwc.stateSubsidiesTotalReselling * totalPower
  }

  public static async build({
    totalPrice,
    totalPower,
    annualProduction,
    bankLoan,
  }: BuildTotalResellingProps): Promise<RentabilityTotalReselling> {
    const rentabilityTotalReselling = new RentabilityTotalReselling({
      totalPrice,
      annualProduction,
      bankLoan,
    })
    await rentabilityTotalReselling.init({ totalPower })
    return rentabilityTotalReselling
  }

  /**
    @brief Calculate the money earned every year during 20 years
    @returns A list of 240 numbers
  */
  calculatePaybackPerMonth(): Tuple<240, number> {
    if (!this.electricityResellPricePerkWh)
      throw new Error('No electricitySellPrice found')
    const savings = new Array(240).fill(
      (this.annualProduction * this.electricityResellPricePerkWh) / 12,
    ) as Tuple<240, number>
    return savings
  }
}
