import { customRoundFloat } from '@/lib/utils/formatters'
import { Tuple } from '@/type-helpers'
import { ConstructorRentabilityProps } from '../type'

export abstract class Rentability {
  totalPrice: number
  stateSubsidies?: number
  annualProduction: number // in kWh
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }

  constructor({
    totalPrice,
    annualProduction,
    bankLoan,
  }: ConstructorRentabilityProps) {
    this.totalPrice = totalPrice
    this.annualProduction = annualProduction / 1000 // in kWh
    this.bankLoan = bankLoan
  }

  abstract calculatePaybackPerMonth(): Tuple<240, number> // 240 numbers for the payback of the 240 first months

  /**
    @brief Calculate the time before that the solar installation is money-making
    @return An object with the number of years and months before the solar installation is money-making
  */
  calculatePaybackPeriod(): { years: number; months: number } {
    if (this.stateSubsidies === undefined)
      throw new Error('State subsidies is undefined')
    const savings = this.calculatePaybackPerMonth()

    let cumulatedSavings = 0
    let monthCountBeforeRentability = 0
    while (
      cumulatedSavings < this.totalPrice - this.stateSubsidies &&
      monthCountBeforeRentability < 240
    ) {
      monthCountBeforeRentability++
      cumulatedSavings += savings[monthCountBeforeRentability - 1]
    }
    if (
      monthCountBeforeRentability === 240 &&
      cumulatedSavings < this.totalPrice
    ) {
      // If the savings are not enough to cover the total price in 20 years
      // we return -1 years and -1 months, it will never happen
      return {
        years: -1,
        months: -1,
      }
    }
    return {
      years: Math.floor(monthCountBeforeRentability / 12),
      months: monthCountBeforeRentability % 12,
    }
  }

  /**
    @brief Calculate the state subsidies of the government for this project
    @return The price
  */
  calculateStateSubsidies(): number {
    if (this.stateSubsidies === undefined)
      // don't put !this.stateSubsidiesPerKwc because it's a number equal to 0 sometimes
      throw new Error('stateSubsidies is undefined')
    return customRoundFloat(this.stateSubsidies, 2)
  }

  /**
    @brief Calculate the monthly instalment for the bank loan
    @return The monthly instalment
  */
  private computeMonthlyInstalment(): number {
    if (!this.bankLoan) {
      throw new Error('Bank loan parameters are not defined')
    }
    const numberOfMonth = this.bankLoan.duration * 12
    const monthlyRate = this.bankLoan.rate / 100 / 12

    if (monthlyRate === 0) {
      // If the interest rate is 0, the monthly instalment is simply the bankLoan divided by the number of months
      return this.bankLoan.amount / numberOfMonth
    }

    const monthlyInstalment =
      (this.bankLoan.amount * monthlyRate) /
      (1 - Math.pow(1 + monthlyRate, -numberOfMonth))
    return monthlyInstalment
  }

  /**
    @brief Calculate the cumulative incomes without loan
    @return A list of 240 numbers for the cumulative incomes over 20 years (240 months)
  */
  calculateCumulativeIncomesNoLoan(): Tuple<240, number> {
    if (this.stateSubsidies === undefined) {
      throw new Error('State subsidies is undefined')
    }
    const savingsPerMonth = this.calculatePaybackPerMonth()
    const cumulativeIncomes: number[] = [-this.totalPrice + this.stateSubsidies] // Start with the total price as a negative value

    for (let month = 1; month < 240; month++) {
      cumulativeIncomes.push(
        customRoundFloat(
          cumulativeIncomes[month - 1] + savingsPerMonth[month - 1],
          2,
        ),
      )
    }
    return cumulativeIncomes as Tuple<240, number>
  }

  /**
    @brief Calculate the cumulative incomes with loan
    @return A list of 240 numbers for the cumulative incomes over 20 years (240 months)
  */
  calculateCumulativeIncomesWithLoan(): Tuple<240, number> | undefined {
    if (!this.bankLoan || this.stateSubsidies === undefined) {
      return
    }

    const monthlyInstalment = this.computeMonthlyInstalment()
    const cumulativeIncomes: number[] = [
      -this.totalPrice + this.bankLoan.amount + this.stateSubsidies,
    ] // Start with the total price as a negative value
    const savingsPerMonth = this.calculatePaybackPerMonth()

    for (let month = 1; month < 240; month++) {
      cumulativeIncomes.push(
        customRoundFloat(
          cumulativeIncomes[month - 1] +
            savingsPerMonth[month - 1] -
            (month <= this.bankLoan.duration * 12 ? monthlyInstalment : 0), // Subtract the monthly instalment only for the first bankLoanDuration
          2,
        ),
      )
    }
    return cumulativeIncomes as Tuple<240, number>
  }
}
