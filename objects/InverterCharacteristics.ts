import {
  decisionAlgorithm,
  defuzzificationBarycenter,
  fuze,
} from './decisionSystem/fuzzyMath'
import { inverterFuzzySystem } from './decisionSystem/fuzzySystemInverter'
import {
  BuildInverterCharacteristicsProps,
  CalculateFuzzyInverterMarkProps,
  ChosenInverter,
  ConstructorInverterCharacteristicsProps,
  DataInverter,
  InverterCombination,
} from './type'

export class InverterCharacteristics {
  inverterCombinations: InverterCombination[]
  chosenInverterCombination: InverterCombination
  invertersInDatabase: DataInverter[]
  microInvertersInDatabase: DataInverter[]
  chosenInverter: ChosenInverter

  private constructor({
    totalPanelCount,
    totalPower,
    chosenInverter,
    installInverterPrice,
    availableInverters,
  }: ConstructorInverterCharacteristicsProps) {
    const microInverters = availableInverters.filter(
      ({ isMicroInverter }) => isMicroInverter,
    )
    const inverters = availableInverters.filter(
      ({ isMicroInverter }) => !isMicroInverter,
    )
    this.chosenInverter = chosenInverter

    this.microInvertersInDatabase = microInverters.map(
      ({ label, model, power, price, mark, id }) => {
        return {
          label,
          model,
          power,
          price,
          mark,
          id,
        }
      },
    )
    this.invertersInDatabase = inverters.map(
      ({ label, model, mark, power, price, id }) => {
        return {
          label,
          model,
          power,
          price,
          mark,
          id,
        }
      },
    )
    this.inverterCombinations = this.computeInverterCombinations({
      totalPower,
      totalPanelCount,
      installInverterPrice,
    })
    if (chosenInverter.automaticChoice) {
      this.chosenInverterCombination = this.chooseBestInverter()
    } else {
      const invertersOfTheList = chosenInverter.invertersCombination.map(
        (inverter) => {
          const found = availableInverters.find(
            ({ id }) => id === inverter.inverterId,
          )
          if (!found) {
            throw new Error('Label Inverter not found')
          }
          return {
            id: found.id,
            count: inverter.count,
            model: found.model,
            price: found.price,
            isMicroInverter: found.isMicroInverter,
            label: found.label,
            mark: found.mark,
          }
        },
      )
      this.chosenInverterCombination = {
        listInverters: invertersOfTheList.map(({ id, count, model }) => ({
          id,
          count,
          model,
        })),
        isMicroInverter: invertersOfTheList[0].isMicroInverter,
        label: invertersOfTheList[0].label,
        mark: invertersOfTheList[0].mark,
        totalPrice: invertersOfTheList.reduce((acc, { price, count }) => {
          return acc + price * count
        }, 0),
      }
      const indexInverterCombination = this.inverterCombinations.findIndex(
        (combination) =>
          combination.label === this.chosenInverterCombination.label &&
          combination.isMicroInverter ===
            this.chosenInverterCombination.isMicroInverter,
      )
      this.inverterCombinations[indexInverterCombination] =
        this.chosenInverterCombination
    }
  }

  public static async build({
    totalPanelCount,
    totalPower,
    chosenInverter,
    installInverterPrice,
    availableInverters,
  }: BuildInverterCharacteristicsProps) {
    const inverterCharacteristics = new InverterCharacteristics({
      totalPanelCount,
      totalPower,
      chosenInverter,
      installInverterPrice,
      availableInverters,
    })
    return inverterCharacteristics
  }

  /**
  @brief Calculate the best combination of inverter for this installation for each label
  @param totalPower: total power of the installation
  @param totalCount: total number of panels
  @param installInverterPrice : price of the installation of an inverter
    (depending of the structure)
  @return A list of for each line in the table (in final page) 
*/
  private computeInverterCombinations({
    totalPower,
    totalPanelCount,
    installInverterPrice,
  }: {
    totalPower: number
    totalPanelCount: number
    installInverterPrice: number
  }): InverterCombination[] {
    // Sort normal inverter by label
    // We need all the inverters of the same label to calculate the best combination
    const labelTreated: string[] = []
    const dataInvertersGroupedByLabel = this.invertersInDatabase.reduce(
      (acc: { label: string; dataInverter: DataInverter[] }[], inverter) => {
        if (!labelTreated.includes(inverter.label)) {
          acc.push({
            label: inverter.label,
            dataInverter: [inverter],
          })
          labelTreated.push(inverter.label)
        } else {
          const index = acc.findIndex(
            (inverterLabel) => inverterLabel.label === inverter.label,
          )
          acc[index].dataInverter.push(inverter)
        }
        return acc
      },
      [],
    )
    const allInverterCombinations = dataInvertersGroupedByLabel.map(
      (invertersList) => {
        const inverterCombinationOfThisLabel =
          this.findBestInverterCombinationByLabel({
            invertersList: invertersList.dataInverter,
            totalPower,
            installInverterPrice,
          })
        return inverterCombinationOfThisLabel
      },
    )

    const allMicroInverterCombinations = this.microInvertersInDatabase.map(
      (microInverter) => {
        const inverterCombinationOfThisLabel =
          this.findBestMicroInverterCombinationByLabel({
            microInverter,
            totalPanelCount,
          })
        return inverterCombinationOfThisLabel
      },
    )
    return allInverterCombinations.concat(allMicroInverterCombinations)
  }

  /**
  @brief Find the best combination of inverters for this installation
  @note : This function finds the best combination for only normal inverters
  @param listInverters : list of inverters of a same label
  @param totalPower : total power of the installation
  @param installInverterPrice : price of the installation of an inverter 
    (depending of the structure)

  @return Combination information
*/
  private findBestInverterCombinationByLabel({
    // static to be used in test file
    invertersList,
    totalPower,
    installInverterPrice,
  }: {
    invertersList: DataInverter[]
    totalPower: number
    installInverterPrice: number
  }): InverterCombination {
    const inverterCount = invertersList.length
    totalPower = Math.ceil(totalPower)

    // variable initialization

    // smallestPrice is an array containing at index i/power the minimum price for the
    // actual power with the i first inverters of the label

    // invertersUsed is an array containing at index i/power the combination of
    // the inverters with the low cost to accept the power
    const combinationMatrix: {
      inverterUsed: {
        id: string
        count: number
        model: string
      }[]
      smallestPrice: number
    }[][] = Array.from({ length: inverterCount + 1 }, () =>
      Array.from({ length: totalPower + 1 }, (_, colIndex) => ({
        inverterUsed: [],
        // colIndex 0 => power = 0 => smallest price = 0, else we put +infinity
        smallestPrice: colIndex === 0 ? 0 : Number.POSITIVE_INFINITY,
      })),
    )

    // Complete the first line
    for (let power = 0; power <= totalPower; power++) {
      // With a single inverter, the only solution is to take the required number
      // of this inverter to cover the power
      const requiredInverterQuantity = Math.ceil(power / invertersList[0].power)
      combinationMatrix[1][power] = {
        inverterUsed: [
          {
            id: invertersList[0].id,
            count: requiredInverterQuantity,
            model: invertersList[0].model,
          },
        ],
        smallestPrice:
          requiredInverterQuantity *
          (invertersList[0].price + installInverterPrice),
      }
    }

    for (
      let currentInverterIndex = 2; // we already did the first inverter
      currentInverterIndex <= inverterCount;
      currentInverterIndex++
    ) {
      const currentInverterPrice = invertersList[currentInverterIndex - 1].price
      const currentInverterPower = invertersList[currentInverterIndex - 1].power
      const currentInverterModel = invertersList[currentInverterIndex - 1].model
      const currentInverterId = invertersList[currentInverterIndex - 1].id

      // complete the line of the current inverter
      for (let power = 1; power <= totalPower; power++) {
        if (power <= currentInverterPower) {
          // We test if the current inverter alone is better than the previous ones
          // and we fill the cell i/power

          if (
            currentInverterPrice + installInverterPrice <
            combinationMatrix[currentInverterIndex - 1][power].smallestPrice
          ) {
            // Puts the price with only the current inverter
            combinationMatrix[currentInverterIndex][power] = {
              inverterUsed: [
                {
                  id: currentInverterId,
                  count: 1,
                  model: currentInverterModel,
                },
              ],
              smallestPrice: currentInverterPrice + installInverterPrice,
            }
          } else {
            // Puts the information of the previous line
            combinationMatrix[currentInverterIndex][power] = {
              ...combinationMatrix[currentInverterIndex - 1][power],
            }
          }
        } else {
          /* In this case, we have two choices to fill
          the cell i/power is equal to the minimum between :
            1. The price of the same power with the first i-1 inverters (previous line, same column)
            2. The price of power = (power - currentInverterPower) of the current inverter by adding
                the price of the current inverter and the time spent to install
                another one (same line, current column - currentInverterPower)
          */
          const isLastLineBetter =
            combinationMatrix[currentInverterIndex - 1][power].smallestPrice <
            combinationMatrix[currentInverterIndex][
              power - currentInverterPower
            ].smallestPrice +
              currentInverterPrice +
              installInverterPrice

          if (isLastLineBetter) {
            // We take the previous line
            combinationMatrix[currentInverterIndex][power] = {
              ...combinationMatrix[currentInverterIndex - 1][power],
            }
          } else {
            // We take the current line with power - currentInverterPower
            // and we add the current inverter
            combinationMatrix[currentInverterIndex][power] = {
              smallestPrice:
                combinationMatrix[currentInverterIndex][
                  power - currentInverterPower
                ].smallestPrice +
                currentInverterPrice +
                installInverterPrice,
              inverterUsed: [
                ...combinationMatrix[currentInverterIndex][
                  power - currentInverterPower
                ].inverterUsed,
              ],
            }

            const isCurrentInverterInList = combinationMatrix[
              currentInverterIndex
            ][power - currentInverterPower].inverterUsed.some(
              ({ id }) => id === currentInverterId,
            )
            if (isCurrentInverterInList) {
              // If the current inverter is already in the list, we just need to update the counter
              combinationMatrix[currentInverterIndex][
                power
              ].inverterUsed.forEach(({ id, count }) => {
                if (id === currentInverterId) {
                  count++
                }
              })
            } else {
              // Else we add the current inverter to the list
              combinationMatrix[currentInverterIndex][power].inverterUsed.push({
                id: currentInverterId,
                count: 1,
                model: currentInverterModel,
              })
            }
          }
        }
      }
    }
    return {
      listInverters: combinationMatrix[inverterCount][totalPower].inverterUsed,
      totalPrice: combinationMatrix[inverterCount][totalPower].smallestPrice,
      label: invertersList[0].label,
      mark: invertersList[0].mark,
      isMicroInverter: false,
    }
  }

  /**
  @brief Find the best combination of micro inverter for this installation
  @param microInverter : micro inverter information
  @param totalPanelCount: total number of panels
  @return Combination information
  */
  private findBestMicroInverterCombinationByLabel({
    microInverter,
    totalPanelCount,
  }: {
    microInverter: DataInverter
    totalPanelCount: number
  }): InverterCombination {
    return {
      listInverters: [
        {
          id: microInverter.id,
          count: totalPanelCount,
          model: microInverter.model,
        },
      ],
      totalPrice: totalPanelCount * microInverter.price,
      label: microInverter.label,
      mark: microInverter.mark,
      isMicroInverter: true,
    }
  }

  /**
  @brief Calculate the mark of this inverter label with the fuzzy system
  @param relativeMarkMaterial : mark of the material between 0 and 1 (0 = lowest mark in the BDD, 1 = biggest mark in the BDD) 
  @param relativePrice : price between 0 and 1 (0 = lowest price in the BDD, 1 = biggest price in the BDD)
  @return Inverter mark
*/
  private calculateFuzzyInverterMark({
    relativeMaterialMark,
    relativePrice,
  }: CalculateFuzzyInverterMarkProps): number {
    // SF1 : Result
    const startValues = [
      {
        entryName: 'quality',
        entryValue: relativeMaterialMark,
      },
      {
        entryName: 'savingMoney',
        entryValue: relativePrice,
      },
    ]

    const valuesFuzedInverterResult = fuze(startValues, inverterFuzzySystem) //Fuze of the Power entry in Max-Min-Intersection

    const csqInverterResult = decisionAlgorithm({
      valueFuzed: valuesFuzedInverterResult,
      fuzzySystem: inverterFuzzySystem,
      Tnorme: 'ProbabilistPondered',
      wantedCoefficients: this.chosenInverter.wantedCoefficients,
    })

    // Defuzzification of the result
    const inverterResult = defuzzificationBarycenter(csqInverterResult)
    return inverterResult
  }

  /**
  @brief For each inverter label, it gets back the mark and save the best
  @return Inverter information of the best one
*/
  private chooseBestInverter(): InverterCombination {
    const biggestPrice = Math.max(
      ...this.inverterCombinations.map(({ totalPrice }) => totalPrice),
    )
    const lowestPrice = Math.min(
      ...this.inverterCombinations.map(({ totalPrice }) => totalPrice),
    )
    const biggestMaterialMark = Math.max(
      ...this.inverterCombinations.map(({ mark }) => mark),
    )
    const lowestMaterialMark = Math.min(
      ...this.inverterCombinations.map(({ mark }) => mark),
    )

    const diffPrice =
      biggestPrice - lowestPrice === 0 ? 1 : biggestPrice - lowestPrice
    const diffMaterialMark =
      biggestMaterialMark - lowestMaterialMark === 0
        ? 1
        : biggestMaterialMark - lowestMaterialMark
    const { chosenInverterCombination } = this.inverterCombinations.reduce(
      (acc, inverter) => {
        const mark = this.calculateFuzzyInverterMark({
          relativeMaterialMark:
            (inverter.mark - lowestMaterialMark) / diffMaterialMark,
          relativePrice: (inverter.totalPrice - lowestPrice) / diffPrice,
        })
        if (mark > acc.bestMark) {
          return {
            chosenInverterCombination: inverter,
            bestMark: mark,
          }
        } else {
          return acc
        }
      },
      {
        bestMark: -1,
        chosenInverterCombination: this.inverterCombinations[0],
      },
    )
    return chosenInverterCombination
  }
}
