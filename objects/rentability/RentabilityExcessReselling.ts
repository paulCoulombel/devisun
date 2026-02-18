import { prisma } from '@/lib/prisma'
import { Tuple } from '@/type-helpers'
import {
  BuildRentabilityExcessResellingProps,
  ConstructorRentabilityExcessResellingProps,
  IndividualElectricityPrice,
  InitRentabilityExcessResellingProps,
  ProportionProductionConsumption,
} from '../type'
import { Rentability } from './Rentability'

export class RentabilityExcessReselling extends Rentability {
  annualElectricityPriceGrowth: Tuple<20, number>
  electricityResellPrice?: number
  proportionProductionConsumed: ProportionProductionConsumption
  individualElectricityPrice: IndividualElectricityPrice
  stateSubsidies?: number
  batteryPrice: number
  isVirtualBattery: boolean

  private constructor({
    totalPrice,
    annualProduction,
    annualElectricityPriceGrowth,
    batteryPrice,
    isVirtualBattery,
    bankLoan,
    individualElectricityPrice,
    proportionProductionConsumed,
  }: ConstructorRentabilityExcessResellingProps) {
    super({
      totalPrice,
      annualProduction,
      bankLoan,
    })
    this.individualElectricityPrice = individualElectricityPrice
    this.proportionProductionConsumed = proportionProductionConsumed
    this.annualElectricityPriceGrowth = annualElectricityPriceGrowth
    this.batteryPrice = batteryPrice
    this.isVirtualBattery = isVirtualBattery
  }

  private async init({ totalPower }: InitRentabilityExcessResellingProps) {
    const electricityResellPrice = await prisma.rentability.findFirst({
      where: {
        powerMax: {
          gte: Math.ceil(totalPower),
        },
        powerMin: {
          lte: Math.ceil(totalPower),
        },
      },
      select: {
        electricityResellPricePerkWhForExcessResellingRentability: true,
      },
    })
    if (!electricityResellPrice)
      throw new Error('Electricity resell price not found')
    this.electricityResellPrice =
      electricityResellPrice.electricityResellPricePerkWhForExcessResellingRentability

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
        stateSubsidiesExcessReselling: true,
      },
    })
    if (!stateSubsidiesPerKwc) throw new Error('No stateSubsidies found')
    this.stateSubsidies =
      stateSubsidiesPerKwc.stateSubsidiesExcessReselling * totalPower
  }

  public static async build({
    totalPrice,
    totalPower,
    annualProduction,
    annualElectricityPriceGrowth,
    batteryPrice,
    isVirtualBattery,
    bankLoan,
    individualElectricityPrice,
    proportionProductionConsumed,
  }: BuildRentabilityExcessResellingProps): Promise<RentabilityExcessReselling> {
    const rentabilityExcessReselling = new RentabilityExcessReselling({
      totalPrice,
      annualProduction,
      annualElectricityPriceGrowth,
      batteryPrice,
      isVirtualBattery,
      bankLoan,
      individualElectricityPrice,
      proportionProductionConsumed,
    })
    await rentabilityExcessReselling.init({ totalPower })
    return rentabilityExcessReselling
  }

  /**
    @briefCalculate The saving money each month during 20 years
    @return A list of 240 numbers
  */
  calculatePaybackPerMonth(): Tuple<240, number> {
    const individualElectricityPriceGrowth = [0]
    for (let priceChanging = 0; priceChanging < 40; priceChanging++) {
      // 2 changes per year so one value is for 6 months
      individualElectricityPriceGrowth.push(
        individualElectricityPriceGrowth[
          individualElectricityPriceGrowth.length - 1
        ] +
          this.annualElectricityPriceGrowth[Math.floor(priceChanging / 2)] / 2,
      )
    }
    const monthlyProduction = this.annualProduction / 12
    const months = Array.from({ length: 240 }, (_, i) => i)
    const savings = months.map((currentMonth) => {
      if (!this.electricityResellPrice)
        throw new Error('ElectricityResellPrice is undefined')
      // Calculate the savings for the current month
      const batteryVirtualPrice = this.isVirtualBattery ? this.batteryPrice : 0
      let currentMonthSavings = -batteryVirtualPrice // We subtract the battery price
      let totalProportionProductionConsumed = 0
      if (
        this.individualElectricityPrice.contractType === 'NoDifferentiation' &&
        this.proportionProductionConsumed.contractType === 'NoDifferentiation'
      ) {
        // no electricity price temporal differentiation
        currentMonthSavings +=
          ((individualElectricityPriceGrowth[Math.floor(currentMonth / 6)] +
            this.individualElectricityPrice.price) * // we take the electricity price of the current month
            monthlyProduction * // we multiply by the monthly production and the part of the production consumed
            this.proportionProductionConsumed.proportion) /
          100 // divide by 100 to get ratio and not the percentage

        totalProportionProductionConsumed =
          this.proportionProductionConsumed.proportion
      } else if (
        this.individualElectricityPrice.contractType === 'OffPeaks' &&
        this.proportionProductionConsumed.contractType === 'OffPeaks'
      ) {
        currentMonthSavings += // HP
          ((individualElectricityPriceGrowth[Math.floor(currentMonth / 6)] +
            this.individualElectricityPrice.price.HP) *
            monthlyProduction *
            this.proportionProductionConsumed.proportion.HP) /
          100
        currentMonthSavings += // HC
          ((individualElectricityPriceGrowth[Math.floor(currentMonth / 6)] +
            this.individualElectricityPrice.price.HC) *
            monthlyProduction *
            this.proportionProductionConsumed.proportion.HC) /
          100

        totalProportionProductionConsumed =
          this.proportionProductionConsumed.proportion.HC +
          this.proportionProductionConsumed.proportion.HP
      } else if (
        this.individualElectricityPrice.contractType === 'OffPeaks2Seasons' &&
        this.proportionProductionConsumed.contractType === 'OffPeaks2Seasons'
      ) {
        currentMonthSavings += // HPB
          ((individualElectricityPriceGrowth[Math.floor(currentMonth / 6)] +
            this.individualElectricityPrice.price.HPB) *
            monthlyProduction *
            this.proportionProductionConsumed.proportion.HPB) /
          100
        currentMonthSavings += // HCB
          ((individualElectricityPriceGrowth[Math.floor(currentMonth / 6)] +
            this.individualElectricityPrice.price.HCB) *
            monthlyProduction *
            this.proportionProductionConsumed.proportion.HCB) /
          100
        currentMonthSavings += // HPH
          ((individualElectricityPriceGrowth[Math.floor(currentMonth / 6)] +
            this.individualElectricityPrice.price.HPH) *
            monthlyProduction *
            this.proportionProductionConsumed.proportion.HPH) /
          100
        currentMonthSavings += // HCH
          ((individualElectricityPriceGrowth[Math.floor(currentMonth / 6)] +
            this.individualElectricityPrice.price.HCH) *
            monthlyProduction *
            this.proportionProductionConsumed.proportion.HCH) /
          100

        totalProportionProductionConsumed =
          this.proportionProductionConsumed.proportion.HCH +
          this.proportionProductionConsumed.proportion.HCB +
          this.proportionProductionConsumed.proportion.HPH +
          this.proportionProductionConsumed.proportion.HPB
      } else {
        console.error(
          'Incoherent individual electricity price or proportion : ',
          {
            individualElectricityPrice: this.individualElectricityPrice,
            proportionProductionConsumed: this.proportionProductionConsumed,
          },
        )
        throw new Error('Incoherent individual electricity price or proportion')
      }

      currentMonthSavings +=
        this.electricityResellPrice * // We take the resell price and multiply by the monthly production not consumed
        (1 - totalProportionProductionConsumed / 100) *
        monthlyProduction
      return currentMonthSavings
    }) as Tuple<240, number>
    return savings
  }
}
