import { customRoundFloat } from '@/lib/utils/formatters'
import { eachDayOfInterval, isSameDay, setYear } from 'date-fns'
import {
  BatteryLevel,
  BuildPieChartsProps,
  ConstructorPieChartsProps,
  ConsumptionProduction,
  ProportionProductionConsumption,
} from '../type'

export class PieChartsObject {
  proportionProductionConsumed: ProportionProductionConsumption
  proportionConsumptionProduced: ProportionProductionConsumption
  proportionConsumptionBought: ProportionProductionConsumption
  proportionProductionLost: ProportionProductionConsumption

  private constructor({
    proportionProductionConsumed,
    proportionConsumptionProduced,
    proportionConsumptionBought,
    proportionProductionLost,
  }: ConstructorPieChartsProps) {
    this.proportionProductionConsumed = proportionProductionConsumed
    this.proportionConsumptionProduced = proportionConsumptionProduced
    this.proportionConsumptionBought = proportionConsumptionBought
    this.proportionProductionLost = proportionProductionLost
  }

  public static build({
    proportionProductionConsumed,
    proportionConsumptionProduced,
    proportionConsumptionBought,
    proportionProductionLost,
  }: BuildPieChartsProps): PieChartsObject {
    const pieCharts = new PieChartsObject({
      proportionProductionConsumed,
      proportionConsumptionProduced,
      proportionConsumptionBought,
      proportionProductionLost,
    })
    return pieCharts
  }

  /**
   * @brief Calculate the percentage of electricity produced that is used for self-consumption (and therefore not sold)
   * @brief Calculate the percentage of electricity consumed that is self-produced (and therefore not purchased)
   * @param consumptionProduction : array of the daily production and consumption electricity
   *        the data of electricity consumption and production for a single month (in Wh)
   * @param contractType : the type of electricity contract (e.g. 'OffPeaks', 'OffPeaks2Seasons', 'NoDifferentiation')
   * @param isOffPeak({ indexHour, offPeakSlotsHour })StartHour : the start hour of the off-peak hours
   * @param isOffPeak({ indexHour, offPeakSlotsHour })StartMinute : the start minute of the off-peak hours
   * @param isOffPeak({ indexHour, offPeakSlotsHour })EndHour : the end hour of the off-peak hours
   * @param isOffPeak({ indexHour, offPeakSlotsHour })EndMinute : the end minute of the off-peak hours
   *
   * @return proportionProductionConsumed: the percentage of electricity produced that is used for self-consumption (and therefore not sold)
   * @return proportionConsumptionProduced: the percentage of electricity consumed that is self-produced (and therefore not purchased)
   */
  public static computePercentagesUsed({
    consumptionProduction,
    contractType,
    offPeakSlots,
  }: {
    consumptionProduction: ConsumptionProduction
    contractType: 'OffPeaks' | 'OffPeaks2Seasons' | 'NoDifferentiation'
    offPeakSlots?: { start: number; end: number }[]
  }): {
    proportionProductionConsumed: ProportionProductionConsumption
    proportionConsumptionProduced: ProportionProductionConsumption
    proportionConsumptionBought: ProportionProductionConsumption
    proportionProductionLost: ProportionProductionConsumption
  } {
    // The total electricity consumed (bought and self-produced)
    const totalConsumption = consumptionProduction.reduce(
      (yearAcc, dailyConsumption) =>
        yearAcc +
        dailyConsumption.consumption.reduce(
          (dayAcc, consumptionOfOneHour) => dayAcc + consumptionOfOneHour,
          0,
        ),
      0,
    )
    // The total electricity produced (sold and self-consumed)
    const totalProduction = consumptionProduction.reduce(
      (yearAcc, dailyProduction) =>
        yearAcc +
        dailyProduction.production.reduce(
          (dayAcc, productionOfOneHour) => dayAcc + productionOfOneHour,
          0,
        ),
      0,
    )

    if (contractType === 'NoDifferentiation') {
      // Case 1: no temporal differentiation for the electricity price

      // The electricity produced and consumed at the same time
      const productionConsumed = consumptionProduction.reduce(
        (yearAcc, dailyProduction, indexYear) =>
          yearAcc +
          dailyProduction.production.reduce(
            (dayAcc, productionOfOneHour, indexHour) =>
              dayAcc +
              Math.min(
                productionOfOneHour,
                consumptionProduction[indexYear].consumption[indexHour],
              ),
            0,
          ),
        0,
      )
      const proportionConsumptionProduced =
        totalConsumption === 0
          ? 0
          : customRoundFloat((productionConsumed / totalConsumption) * 100, 2)
      const proportionProductionConsumed =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumed / totalProduction) * 100, 2)
      return {
        proportionProductionConsumed: {
          contractType,
          proportion: proportionProductionConsumed,
        },
        proportionConsumptionProduced: {
          contractType,
          proportion: proportionConsumptionProduced,
        },
        proportionConsumptionBought: {
          contractType,
          proportion: 100 - proportionConsumptionProduced,
        },
        proportionProductionLost: {
          contractType,
          proportion: 100 - proportionProductionConsumed,
        },
      }
    } else if (contractType === 'OffPeaks') {
      // Case 2: Off-peak pricing for the electricity
      if (!offPeakSlots) {
        throw new Error('Off-peak hours must be fully defined')
      }
      const offPeakSlotsHour = offPeakSlots.map((slot) => {
        const offPeakStartHour =
          slot.start % 60 < 30
            ? Math.floor(slot.start / 60)
            : Math.floor(slot.start / 60) + 1
        const offPeakEndHour =
          slot.end % 60 < 30
            ? Math.floor(slot.end / 60)
            : Math.floor(slot.end / 60) + 1
        return { start: offPeakStartHour, end: offPeakEndHour }
      })

      // The electricity produced and consumed at the same time
      // cspell: disable next-line
      // HC = Heures Creuses; HP = Heures Pleines
      let productionLostHC = 0
      let productionLostHP = 0
      let consumptionBoughtHC = 0
      let consumptionBoughtHP = 0
      const productionConsumedHC = consumptionProduction.reduce(
        (yearAcc, dailyProduction, indexYear) =>
          yearAcc +
          dailyProduction.production.reduce(
            (dayAcc, productionOfOneHour, indexHour) => {
              if (isOffPeak({ indexHour, offPeakSlotsHour })) {
                if (
                  productionOfOneHour <
                  consumptionProduction[indexYear].consumption[indexHour]
                ) {
                  consumptionBoughtHC +=
                    consumptionProduction[indexYear].consumption[indexHour] -
                    productionOfOneHour
                } else {
                  productionLostHC +=
                    productionOfOneHour -
                    consumptionProduction[indexYear].consumption[indexHour]
                }
                return (
                  // Off-peak hours so we add the minimum of production and consumption
                  dayAcc +
                  Math.min(
                    productionOfOneHour,
                    consumptionProduction[indexYear].consumption[indexHour],
                  )
                )
              }
              return dayAcc // Peak hours so we do not add anything (not the good variable)
            },
            0,
          ),
        0,
      )
      const productionConsumedHP = consumptionProduction.reduce(
        (yearAcc, dailyProduction, indexYear) =>
          yearAcc +
          dailyProduction.production.reduce(
            (dayAcc, productionOfOneHour, indexHour) => {
              if (!isOffPeak({ indexHour, offPeakSlotsHour })) {
                if (
                  productionOfOneHour <
                  consumptionProduction[indexYear].consumption[indexHour]
                ) {
                  consumptionBoughtHP +=
                    consumptionProduction[indexYear].consumption[indexHour] -
                    productionOfOneHour
                } else {
                  productionLostHP +=
                    productionOfOneHour -
                    consumptionProduction[indexYear].consumption[indexHour]
                }
                return (
                  // Peak hours so we add the minimum of production and consumption
                  dayAcc +
                  Math.min(
                    productionOfOneHour,
                    consumptionProduction[indexYear].consumption[indexHour],
                  )
                )
              }
              return dayAcc // Off-peak hours so we do not add anything (not the good variable)
            },
            0,
          ),
        0,
      )
      const proportionConsumptionProducedHC =
        totalConsumption === 0
          ? 0
          : customRoundFloat((productionConsumedHC / totalConsumption) * 100, 2)
      const proportionProductionConsumedHC =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHC / totalProduction) * 100, 2)

      const proportionConsumptionProducedHP =
        totalConsumption === 0
          ? 0
          : customRoundFloat((productionConsumedHP / totalConsumption) * 100, 2)
      const proportionProductionConsumedHP =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHP / totalProduction) * 100, 2)

      const proportionProductionLostHP =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHP / totalProduction) * 100, 2)
      const proportionConsumptionBoughtHP =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHP / totalConsumption) * 100, 2)

      const proportionProductionLostHC =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHC / totalProduction) * 100, 2)
      const proportionConsumptionBoughtHC =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHC / totalConsumption) * 100, 2)

      return {
        proportionProductionConsumed: {
          contractType,
          proportion: {
            HC: proportionProductionConsumedHC,
            HP: proportionProductionConsumedHP,
          },
        },
        proportionProductionLost: {
          contractType,
          proportion: {
            HC: proportionProductionLostHC,
            HP: proportionProductionLostHP,
          },
        },
        proportionConsumptionProduced: {
          contractType,
          proportion: {
            HC: proportionConsumptionProducedHC,
            HP: proportionConsumptionProducedHP,
          },
        },
        proportionConsumptionBought: {
          contractType,
          proportion: {
            HC: proportionConsumptionBoughtHC,
            HP: proportionConsumptionBoughtHP,
          },
        },
      }
    } else if (contractType === 'OffPeaks2Seasons') {
      // Case 3: 4 different prices

      if (!offPeakSlots) {
        throw new Error('Off-peak hours must be fully defined')
      }
      const offPeakSlotsHour = offPeakSlots.map((slot) => {
        const offPeakStartHour =
          slot.start % 60 < 30
            ? Math.floor(slot.start / 60)
            : Math.floor(slot.start / 60) + 1
        const offPeakEndHour =
          slot.end % 60 < 30
            ? Math.floor(slot.end / 60)
            : Math.floor(slot.end / 60) + 1
        return { start: offPeakStartHour, end: offPeakEndHour }
      })
      // The electricity produced and consumed at the same time
      // cspell: disable next-line
      // HCB = Heures Creuses Basse saison; HCH = Heures Creuses Haute saison; HPB = Heures Pleines Basse saison; HPH = Heures Pleines Haute saison
      // low season is from April to October (included)
      let productionLostHCB = 0
      let productionLostHPB = 0
      let productionLostHCH = 0
      let productionLostHPH = 0
      let consumptionBoughtHCB = 0
      let consumptionBoughtHPB = 0
      let consumptionBoughtHCH = 0
      let consumptionBoughtHPH = 0
      const productionConsumedHCB = consumptionProduction.reduce(
        (yearAcc, dailyProduction, indexYear) => {
          if (
            dailyProduction.date.getMonth() < 3 ||
            dailyProduction.date.getMonth() > 9
          ) {
            return yearAcc // Not in the low season
          }
          return (
            yearAcc +
            dailyProduction.production.reduce(
              (dayAcc, productionOfOneHour, indexHour) => {
                if (isOffPeak({ indexHour, offPeakSlotsHour })) {
                  if (
                    productionOfOneHour <
                    consumptionProduction[indexYear].consumption[indexHour]
                  ) {
                    consumptionBoughtHCB +=
                      consumptionProduction[indexYear].consumption[indexHour] -
                      productionOfOneHour
                  } else {
                    productionLostHCB +=
                      productionOfOneHour -
                      consumptionProduction[indexYear].consumption[indexHour]
                  }
                  return (
                    // Off-peak hours so we add the minimum of production and consumption
                    dayAcc +
                    Math.min(
                      productionOfOneHour,
                      consumptionProduction[indexYear].consumption[indexHour],
                    )
                  )
                }
                return dayAcc // Peak hours so we do not add anything (not the good variable)
              },
              0,
            )
          )
        },
        0,
      )

      const productionConsumedHPB = consumptionProduction.reduce(
        (yearAcc, dailyProduction, indexYear) => {
          if (
            dailyProduction.date.getMonth() < 3 ||
            dailyProduction.date.getMonth() > 9
          ) {
            return yearAcc // Not in the low season
          }
          return (
            yearAcc +
            dailyProduction.production.reduce(
              (dayAcc, productionOfOneHour, indexHour) => {
                if (!isOffPeak({ indexHour, offPeakSlotsHour })) {
                  if (
                    productionOfOneHour <
                    consumptionProduction[indexYear].consumption[indexHour]
                  ) {
                    consumptionBoughtHPB +=
                      consumptionProduction[indexYear].consumption[indexHour] -
                      productionOfOneHour
                  } else {
                    productionLostHPB +=
                      productionOfOneHour -
                      consumptionProduction[indexYear].consumption[indexHour]
                  }
                  return (
                    // Peak hours so we add the minimum of production and consumption
                    dayAcc +
                    Math.min(
                      productionOfOneHour,
                      consumptionProduction[indexYear].consumption[indexHour],
                    )
                  )
                }
                return dayAcc // Off-peak hours so we do not add anything (not the good variable)
              },
              0,
            )
          )
        },
        0,
      )

      const productionConsumedHCH = consumptionProduction.reduce(
        (yearAcc, dailyProduction, indexYear) => {
          if (
            dailyProduction.date.getMonth() >= 3 &&
            dailyProduction.date.getMonth() <= 9
          ) {
            return yearAcc // In the low season
          }
          return (
            yearAcc +
            dailyProduction.production.reduce(
              (dayAcc, productionOfOneHour, indexHour) => {
                if (isOffPeak({ indexHour, offPeakSlotsHour })) {
                  if (
                    productionOfOneHour <
                    consumptionProduction[indexYear].consumption[indexHour]
                  ) {
                    consumptionBoughtHCH +=
                      consumptionProduction[indexYear].consumption[indexHour] -
                      productionOfOneHour
                  } else {
                    productionLostHCH +=
                      productionOfOneHour -
                      consumptionProduction[indexYear].consumption[indexHour]
                  }
                  return (
                    // Off-peak hours so we add the minimum of production and consumption
                    dayAcc +
                    Math.min(
                      productionOfOneHour,
                      consumptionProduction[indexYear].consumption[indexHour],
                    )
                  )
                }
                return dayAcc // Peak hours so we do not add anything (not the good variable)
              },
              0,
            )
          )
        },
        0,
      )

      const productionConsumedHPH = consumptionProduction.reduce(
        (yearAcc, dailyProduction, indexYear) => {
          if (
            dailyProduction.date.getMonth() >= 3 &&
            dailyProduction.date.getMonth() <= 9
          ) {
            return yearAcc // In the low season
          }
          return (
            yearAcc +
            dailyProduction.production.reduce(
              (dayAcc, productionOfOneHour, indexHour) => {
                if (!isOffPeak({ indexHour, offPeakSlotsHour })) {
                  if (
                    productionOfOneHour <
                    consumptionProduction[indexYear].consumption[indexHour]
                  ) {
                    consumptionBoughtHPH +=
                      consumptionProduction[indexYear].consumption[indexHour] -
                      productionOfOneHour
                  } else {
                    productionLostHPH +=
                      productionOfOneHour -
                      consumptionProduction[indexYear].consumption[indexHour]
                  }
                  return (
                    // Peak hours so we add the minimum of production and consumption
                    dayAcc +
                    Math.min(
                      productionOfOneHour,
                      consumptionProduction[indexYear].consumption[indexHour],
                    )
                  )
                }
                return dayAcc // Off-peak hours so we do not add anything (not the good variable)
              },
              0,
            )
          )
        },
        0,
      )

      const proportionConsumptionProducedHCB =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHCB / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHCB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHCB / totalProduction) * 100, 2)

      const proportionConsumptionProducedHPB =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHPB / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHPB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHPB / totalProduction) * 100, 2)

      const proportionConsumptionProducedHCH =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHCH / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHCH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHCH / totalProduction) * 100, 2)

      const proportionConsumptionProducedHPH =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHPH / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHPH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHPH / totalProduction) * 100, 2)

      const proportionConsumptionBoughtHCB =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHCB / totalConsumption) * 100, 2)
      const proportionConsumptionBoughtHCH =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHCH / totalConsumption) * 100, 2)
      const proportionConsumptionBoughtHPB =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHPB / totalConsumption) * 100, 2)
      const proportionConsumptionBoughtHPH =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHPH / totalConsumption) * 100, 2)

      const proportionProductionLostHCB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHCB / totalProduction) * 100, 2)
      const proportionProductionLostHCH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHCH / totalProduction) * 100, 2)
      const proportionProductionLostHPB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHPB / totalProduction) * 100, 2)
      const proportionProductionLostHPH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHPH / totalProduction) * 100, 2)

      return {
        proportionProductionConsumed: {
          contractType,
          proportion: {
            HCB: proportionProductionConsumedHCB,
            HCH: proportionProductionConsumedHCH,
            HPB: proportionProductionConsumedHPB,
            HPH: proportionProductionConsumedHPH,
          },
        },
        proportionConsumptionProduced: {
          contractType,
          proportion: {
            HCB: proportionConsumptionProducedHCB,
            HCH: proportionConsumptionProducedHCH,
            HPB: proportionConsumptionProducedHPB,
            HPH: proportionConsumptionProducedHPH,
          },
        },
        proportionConsumptionBought: {
          contractType,
          proportion: {
            HCB: proportionConsumptionBoughtHCB,
            HCH: proportionConsumptionBoughtHCH,
            HPB: proportionConsumptionBoughtHPB,
            HPH: proportionConsumptionBoughtHPH,
          },
        },
        proportionProductionLost: {
          contractType,
          proportion: {
            HCB: proportionProductionLostHCB,
            HCH: proportionProductionLostHCH,
            HPB: proportionProductionLostHPB,
            HPH: proportionProductionLostHPH,
          },
        },
      }
    } else {
      throw new Error(`Invalid contract type value: ${contractType}`)
    }
  }

  /**
   * @brief Compute the use of a battery
   * @brief Calculate the percentage of electricity produced that is used for self-consumption (and therefore not sold) with battery
   * @brief Calculate the percentage of electricity consumed that is self-produced (and therefore not purchased) with battery
   * @brief Calculate the percentage of the battery used at each hour (can be displayed on a graph, see if it is of good size...)
   * @param consumptionProduction : array of the daily production and consumption electricity
   * @param batteryCapacityInkWh : the capacity of the battery (virtual or not) in Wh
   * @param contractType : the type of the electricity contract
   * @param offPeaklots : the list of off-peak time slots
   *
   * @return proportionProductionConsumed: the percentage of electricity produced that is used for self-consumption (and therefore not sold) with battery
   * @return proportionConsumptionProduced: the percentage of electricity consumed that is self-produced (and therefore not purchased) with battery
   * @return batteryLevel: array of the percentage of the battery level at each end of a day
   */
  public static computePercentagesUsedWithBattery({
    consumptionProduction,
    batteryCapacityInkWh,
    contractType,
    offPeakSlots,
  }: {
    consumptionProduction: ConsumptionProduction
    batteryCapacityInkWh: number
    contractType: 'OffPeaks' | 'OffPeaks2Seasons' | 'NoDifferentiation'
    offPeakSlots?: { start: number; end: number }[]
  }): {
    proportionProductionConsumed: ProportionProductionConsumption
    proportionConsumptionProduced: ProportionProductionConsumption
    proportionConsumptionBought: ProportionProductionConsumption
    proportionProductionLost: ProportionProductionConsumption
    batteryLevel: BatteryLevel
  } {
    const totalProduction = consumptionProduction
      .map(
        (dailyConsumptionProduction) => dailyConsumptionProduction.production,
      )
      .reduce(
        (yearAcc, dailyProduction) =>
          yearAcc +
          dailyProduction.reduce(
            (dayAcc, productionOfOneHour) => dayAcc + productionOfOneHour,
            0,
          ),
        0,
      )
    const totalConsumption = consumptionProduction
      .map(
        (dailyConsumptionProduction) => dailyConsumptionProduction.consumption,
      )
      .reduce(
        (yearAcc, dailyConsumption) =>
          yearAcc +
          dailyConsumption.reduce(
            (dayAcc, consumptionOfOneHour) => dayAcc + consumptionOfOneHour,
            0,
          ),
        0,
      )

    if (contractType === 'NoDifferentiation') {
      // Case 1: no temporal differentiation for the electricity price

      let productionConsumed = 0 // The electricity produced and consumed at the same time
      let currentBatteryLevel = 0

      // The battery level at each end of the day sort by month
      const battery = eachDayOfInterval({
        start: new Date(2024, 0, 1),
        end: new Date(2024, 11, 31), // 2024 is a leap year and we change the year after (l.167) so it is not important
      }).map((day) => {
        const consumptionProductionOnThatDay = consumptionProduction.find(
          (dailyProduction) => {
            day = setYear(day, dailyProduction.date.getFullYear())
            return isSameDay(dailyProduction.date, day)
          },
        )
        if (!consumptionProductionOnThatDay) return
        consumptionProductionOnThatDay.production.forEach(
          (productionForOneHour, indexHour) => {
            productionConsumed += Math.min(
              productionForOneHour + currentBatteryLevel,
              consumptionProductionOnThatDay.consumption[indexHour],
            )
            currentBatteryLevel = Math.min(
              Math.max(
                0,
                currentBatteryLevel +
                  productionForOneHour -
                  consumptionProductionOnThatDay.consumption[indexHour],
              ),
              batteryCapacityInkWh,
            )
          },
        )
        return {
          date: day,
          level: currentBatteryLevel,
        }
      })
      const proportionConsumptionProduced = customRoundFloat(
        (productionConsumed / totalConsumption) * 100,
        2,
      )
      const proportionProductionConsumed = customRoundFloat(
        (productionConsumed / totalProduction) * 100,
        2,
      )
      return {
        proportionProductionConsumed: {
          contractType,
          proportion: proportionProductionConsumed,
        },
        proportionConsumptionProduced: {
          contractType,
          proportion: proportionConsumptionProduced,
        },
        proportionConsumptionBought: {
          contractType,
          proportion: 100 - proportionConsumptionProduced,
        },
        proportionProductionLost: {
          contractType,
          proportion: 100 - proportionProductionConsumed,
        },
        batteryLevel: battery.filter(
          (batteryLevelOfThatDay) => batteryLevelOfThatDay !== undefined, // !!batteryLevelOfThatDay doesn't work because of the 0 value
        ),
      }
    } else if (contractType === 'OffPeaks') {
      // Case 2: Off-peak pricing for the electricity
      if (!offPeakSlots) {
        throw new Error('Off-peak hours must be fully defined')
      }
      const offPeakSlotsHour = offPeakSlots.map((slot) => {
        const offPeakStartHour =
          slot.start % 60 < 30
            ? Math.floor(slot.start / 60)
            : Math.floor(slot.start / 60) + 1
        const offPeakEndHour =
          slot.end % 60 < 30
            ? Math.floor(slot.end / 60)
            : Math.floor(slot.end / 60) + 1
        return { start: offPeakStartHour, end: offPeakEndHour }
      })
      // The electricity produced and consumed at the same time
      // cspell: disable next-line
      // HC = Heures Creuses; HP = Heures Pleines
      let productionConsumedHC = 0
      let productionConsumedHP = 0
      let productionLostHC = 0
      let productionLostHP = 0
      let consumptionBoughtHC = 0
      let consumptionBoughtHP = 0
      let currentBatteryLevel = 0

      // The battery level at each end of the day sort by month
      const battery = eachDayOfInterval({
        start: new Date(2024, 0, 1),
        end: new Date(2024, 11, 31), // 2024 is a leap year and we change the year after (l.167) so it is not important
      }).map((day) => {
        const consumptionProductionOfThisDay = consumptionProduction.find(
          (dailyProduction) => {
            day = setYear(day, dailyProduction.date.getFullYear())
            return isSameDay(dailyProduction.date, day)
          },
        )
        if (!consumptionProductionOfThisDay) return
        consumptionProductionOfThisDay.production.forEach(
          (productionForOneHour, indexHour) => {
            if (isOffPeak({ indexHour, offPeakSlotsHour })) {
              // HC
              if (
                productionForOneHour + currentBatteryLevel <
                consumptionProductionOfThisDay.consumption[indexHour]
              ) {
                consumptionBoughtHC +=
                  consumptionProductionOfThisDay.consumption[indexHour] -
                  (productionForOneHour + currentBatteryLevel)
              } else if (
                productionForOneHour +
                  currentBatteryLevel -
                  consumptionProductionOfThisDay.consumption[indexHour] >
                batteryCapacityInkWh
              ) {
                productionLostHC +=
                  productionForOneHour +
                  currentBatteryLevel -
                  consumptionProductionOfThisDay.consumption[indexHour] -
                  batteryCapacityInkWh
              }
              productionConsumedHC += Math.min(
                productionForOneHour + currentBatteryLevel,
                consumptionProductionOfThisDay.consumption[indexHour],
              )
            } else {
              // HP
              if (
                productionForOneHour + currentBatteryLevel <
                consumptionProductionOfThisDay.consumption[indexHour]
              ) {
                consumptionBoughtHP +=
                  consumptionProductionOfThisDay.consumption[indexHour] -
                  (productionForOneHour + currentBatteryLevel)
              } else if (
                productionForOneHour +
                  currentBatteryLevel -
                  consumptionProductionOfThisDay.consumption[indexHour] >
                batteryCapacityInkWh
              ) {
                productionLostHP +=
                  productionForOneHour +
                  currentBatteryLevel -
                  consumptionProductionOfThisDay.consumption[indexHour] -
                  batteryCapacityInkWh
              }
              productionConsumedHP += Math.min(
                productionForOneHour + currentBatteryLevel,
                consumptionProductionOfThisDay.consumption[indexHour],
              )
            }
            currentBatteryLevel = Math.min(
              Math.max(
                0,
                currentBatteryLevel +
                  productionForOneHour -
                  consumptionProductionOfThisDay.consumption[indexHour],
              ),
              batteryCapacityInkWh,
            )
          },
        )
        return {
          date: day,
          level: currentBatteryLevel,
        }
      })
      const proportionConsumptionProducedHC =
        totalConsumption === 0
          ? 0
          : customRoundFloat((productionConsumedHC / totalConsumption) * 100, 2)
      const proportionProductionConsumedHC =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHC / totalProduction) * 100, 2)

      const proportionConsumptionProducedHP =
        totalConsumption === 0
          ? 0
          : customRoundFloat((productionConsumedHP / totalConsumption) * 100, 2)
      const proportionProductionConsumedHP =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHP / totalProduction) * 100, 2)

      const proportionConsumptionBoughtHC =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHC / totalConsumption) * 100, 2)
      const proportionConsumptionBoughtHP =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHP / totalConsumption) * 100, 2)

      const proportionProductionLostHC =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHC / totalProduction) * 100, 2)
      const proportionProductionLostHP =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHP / totalProduction) * 100, 2)

      return {
        proportionProductionConsumed: {
          contractType,
          proportion: {
            HC: proportionProductionConsumedHC,
            HP: proportionProductionConsumedHP,
          },
        },
        proportionConsumptionProduced: {
          contractType,
          proportion: {
            HC: proportionConsumptionProducedHC,
            HP: proportionConsumptionProducedHP,
          },
        },
        proportionConsumptionBought: {
          contractType,
          proportion: {
            HC: proportionConsumptionBoughtHC,
            HP: proportionConsumptionBoughtHP,
          },
        },
        proportionProductionLost: {
          contractType,
          proportion: {
            HC: proportionProductionLostHC,
            HP: proportionProductionLostHP,
          },
        },
        batteryLevel: battery.filter(
          (batteryLevelOfThatDay) => batteryLevelOfThatDay !== undefined, // !!batteryLevelOfThatDay doesn't work because of the 0 value
        ),
      }
    } else if (contractType === 'OffPeaks2Seasons') {
      // Case 3: 4 different prices

      if (!offPeakSlots) {
        throw new Error('Off-peak hours must be fully defined')
      }
      const offPeakSlotsHour = offPeakSlots.map((slot) => {
        const offPeakStartHour =
          slot.start % 60 < 30
            ? Math.floor(slot.start / 60)
            : Math.floor(slot.start / 60) + 1
        const offPeakEndHour =
          slot.end % 60 < 30
            ? Math.floor(slot.end / 60)
            : Math.floor(slot.end / 60) + 1
        return { start: offPeakStartHour, end: offPeakEndHour }
      })
      // The electricity produced and consumed at the same time
      // cspell: disable next-line
      // HCB = Heures Creuses Basse saison; HCH = Heures Creuses Haute saison; HPB = Heures Pleines Basse saison; HPH = Heures Pleines Haute saison
      // low season is from April to October (included)
      let productionConsumedHCH = 0
      let productionConsumedHPH = 0
      let productionConsumedHCB = 0
      let productionConsumedHPB = 0
      let productionLostHCH = 0
      let productionLostHPH = 0
      let productionLostHCB = 0
      let productionLostHPB = 0
      let consumptionBoughtHCH = 0
      let consumptionBoughtHPH = 0
      let consumptionBoughtHCB = 0
      let consumptionBoughtHPB = 0
      let currentBatteryLevel = 0

      // The battery level at each end of the day sort by month
      const battery = eachDayOfInterval({
        start: new Date(2024, 0, 1),
        end: new Date(2024, 11, 31), // 2024 is a leap year and we change the year after (l.167) so it is not important
      }).map((day) => {
        const consumptionProductionOfThisDay = consumptionProduction.find(
          (dailyProduction) => {
            day = setYear(day, dailyProduction.date.getFullYear())
            return isSameDay(dailyProduction.date, day)
          },
        )
        if (!consumptionProductionOfThisDay) return
        consumptionProductionOfThisDay.production.forEach(
          (productionForOneHour, indexHour) => {
            if (isOffPeak({ indexHour, offPeakSlotsHour })) {
              // HC
              if (day.getMonth() < 3 || day.getMonth() > 9) {
                // HCH
                if (
                  productionForOneHour + currentBatteryLevel <
                  consumptionProductionOfThisDay.consumption[indexHour]
                ) {
                  consumptionBoughtHCH +=
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    (productionForOneHour + currentBatteryLevel)
                } else if (
                  productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] >
                  batteryCapacityInkWh
                ) {
                  productionLostHCH +=
                    productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    batteryCapacityInkWh
                }
                productionConsumedHCH += Math.min(
                  productionForOneHour + currentBatteryLevel,
                  consumptionProductionOfThisDay.consumption[indexHour],
                )
              } else {
                // HCB
                if (
                  productionForOneHour + currentBatteryLevel <
                  consumptionProductionOfThisDay.consumption[indexHour]
                ) {
                  consumptionBoughtHCB +=
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    (productionForOneHour + currentBatteryLevel)
                } else if (
                  productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] >
                  batteryCapacityInkWh
                ) {
                  productionLostHCB +=
                    productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    batteryCapacityInkWh
                }
                productionConsumedHCB += Math.min(
                  productionForOneHour + currentBatteryLevel,
                  consumptionProductionOfThisDay.consumption[indexHour],
                )
              }
            } else {
              // HP
              if (day.getMonth() < 3 || day.getMonth() > 9) {
                // HPH
                if (
                  productionForOneHour + currentBatteryLevel <
                  consumptionProductionOfThisDay.consumption[indexHour]
                ) {
                  consumptionBoughtHPH +=
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    (productionForOneHour + currentBatteryLevel)
                } else if (
                  productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] >
                  batteryCapacityInkWh
                ) {
                  productionLostHPH +=
                    productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    batteryCapacityInkWh
                }
                productionConsumedHPH += Math.min(
                  productionForOneHour + currentBatteryLevel,
                  consumptionProductionOfThisDay.consumption[indexHour],
                )
              } else {
                // HPB
                if (
                  productionForOneHour + currentBatteryLevel <
                  consumptionProductionOfThisDay.consumption[indexHour]
                ) {
                  consumptionBoughtHPB +=
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    (productionForOneHour + currentBatteryLevel)
                } else if (
                  productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] >
                  batteryCapacityInkWh
                ) {
                  productionLostHPB +=
                    productionForOneHour +
                    currentBatteryLevel -
                    consumptionProductionOfThisDay.consumption[indexHour] -
                    batteryCapacityInkWh
                }
                productionConsumedHPB += Math.min(
                  productionForOneHour + currentBatteryLevel,
                  consumptionProductionOfThisDay.consumption[indexHour],
                )
              }
            }
            currentBatteryLevel = Math.min(
              Math.max(
                0,
                currentBatteryLevel +
                  productionForOneHour -
                  consumptionProductionOfThisDay.consumption[indexHour],
              ),
              batteryCapacityInkWh,
            )
          },
        )
        return {
          date: day,
          level: currentBatteryLevel,
        }
      })

      const proportionConsumptionProducedHCB =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHCB / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHCB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHCB / totalProduction) * 100, 2)

      const proportionConsumptionProducedHPB =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHPB / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHPB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHPB / totalProduction) * 100, 2)

      const proportionConsumptionProducedHCH =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHCH / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHCH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHCH / totalProduction) * 100, 2)

      const proportionConsumptionProducedHPH =
        totalConsumption === 0
          ? 0
          : customRoundFloat(
              (productionConsumedHPH / totalConsumption) * 100,
              2,
            )
      const proportionProductionConsumedHPH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionConsumedHPH / totalProduction) * 100, 2)

      const proportionConsumptionBoughtHCB =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHCB / totalConsumption) * 100, 2)
      const proportionConsumptionBoughtHCH =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHCH / totalConsumption) * 100, 2)
      const proportionConsumptionBoughtHPB =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHPB / totalConsumption) * 100, 2)
      const proportionConsumptionBoughtHPH =
        totalConsumption === 0
          ? 0
          : customRoundFloat((consumptionBoughtHPH / totalConsumption) * 100, 2)

      const proportionProductionLostHCB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHCB / totalProduction) * 100, 2)
      const proportionProductionLostHCH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHCH / totalProduction) * 100, 2)
      const proportionProductionLostHPB =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHPB / totalProduction) * 100, 2)
      const proportionProductionLostHPH =
        totalProduction === 0
          ? 0
          : customRoundFloat((productionLostHPH / totalProduction) * 100, 2)

      return {
        proportionProductionConsumed: {
          contractType,
          proportion: {
            HCB: proportionProductionConsumedHCB,
            HCH: proportionProductionConsumedHCH,
            HPB: proportionProductionConsumedHPB,
            HPH: proportionProductionConsumedHPH,
          },
        },
        proportionConsumptionProduced: {
          contractType,
          proportion: {
            HCB: proportionConsumptionProducedHCB,
            HCH: proportionConsumptionProducedHCH,
            HPB: proportionConsumptionProducedHPB,
            HPH: proportionConsumptionProducedHPH,
          },
        },
        proportionConsumptionBought: {
          contractType,
          proportion: {
            HCB: proportionConsumptionBoughtHCB,
            HCH: proportionConsumptionBoughtHCH,
            HPB: proportionConsumptionBoughtHPB,
            HPH: proportionConsumptionBoughtHPH,
          },
        },
        proportionProductionLost: {
          contractType,
          proportion: {
            HCB: proportionProductionLostHCB,
            HCH: proportionProductionLostHCH,
            HPB: proportionProductionLostHPB,
            HPH: proportionProductionLostHPH,
          },
        },
        batteryLevel: battery.filter(
          (batteryLevelOfThatDay) => batteryLevelOfThatDay !== undefined, // !!batteryLevelOfThatDay doesn't work because of the 0 value
        ),
      }
    } else {
      throw new Error(`Invalid contract type value: ${contractType}`)
    }
  }
}

const isOffPeak = ({
  indexHour,
  offPeakSlotsHour,
}: {
  indexHour: number
  offPeakSlotsHour: { start: number; end: number }[]
}) => {
  return offPeakSlotsHour.some(
    (slot) => indexHour >= slot.start - 1 && indexHour < slot.end - 1,
  )
}
