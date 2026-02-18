// cspell: word Kaufmann
import { WantedCoefficients } from '../type'

export type FuzzyClassesValue = {
  name: string
  value: number
}

export type ValueFuzed = {
  entryName: string
  fuzzyClassesValues: FuzzyClassesValue[]
}[]
export type FuzzyClass = {
  name: string
  fuzzyClass: {
    type: string
    coefficients: number[]
  }
}
export type Entry = {
  name: string
  lowerBound: number
  upperBound: number
  fuzzyClasses: FuzzyClass[]
}
export type Rule = {
  precedingEntry: { entryName: string; fuzzyClassName: string }[]
  consequence: string
}
export type Consequence = {
  name: string
  rules: Rule[]
}
export type FuzzySystem = {
  name: string
  entries: Entry[]
  consequences: Consequence[]
}

/**
  @abstract Find the y coordinate of the trapezoidal function which is represented by the coefficients
  @param x : x coordinate of which we have to find the y value
  @param coefficients : function's coefficients. Kaufmann notation (the 4 first make a trapezium and the last is the height) 
  @returns y value
  */
export function computeYForTrapezium(
  x: number,
  coefficients: number[],
): number {
  if (x < coefficients[0]) {
    return 0
  } else if (x < coefficients[1]) {
    return (
      (coefficients[3] / (coefficients[1] - coefficients[0])) * x -
      (coefficients[3] / (coefficients[1] - coefficients[0])) * coefficients[0]
    )
  } else if (x < coefficients[2]) {
    return (
      (coefficients[3] / (coefficients[1] - coefficients[2])) * x -
      (coefficients[3] / (coefficients[1] - coefficients[2])) * coefficients[2]
    )
  }
  return 0
}

/**
  @abstract Saturation function
  @param value : number
  @param lowerBound : lower bound of the interval
  @param upperBound : upper bound of the interval
  @returns value in the bounds
  */
export function saturation(
  value: number,
  lowerBound: number,
  upperBound: number,
): number {
  return Math.max(Math.min(upperBound, value), lowerBound)
}

/**
  @abstract For each entry, it creates an object list with the name of the class and the value (between 0 and 1)
  @param valueToFuze For each object, there are the entry name and the value which isn't fuze 
  @param fuzzySystem fuzzy system with entry that valueToFuze has
  @returns An object list representing the entries. For each entry, the object has the name and an object list representing all the classes with their fuzed value
  */
export function fuze(
  valueToFuze: { entryName: string; entryValue: number }[],
  fuzzySystem: FuzzySystem,
): ValueFuzed {
  return valueToFuze.map(({ entryName, entryValue }) => {
    // Values initialization
    const fuzzyEntry = fuzzySystem.entries.find((e) => e.name === entryName)
    if (!fuzzyEntry) {
      throw new Error('Entry not found in the fuzzy system')
    }
    entryValue = saturation(
      entryValue,
      fuzzyEntry.lowerBound,
      fuzzyEntry.upperBound,
    )
    const fuzzyClassesValues = fuzzyEntry.fuzzyClasses.map(
      ({ name, fuzzyClass }) => {
        return {
          name: name,
          value: computeYForTrapezium(entryValue, fuzzyClass.coefficients),
        }
      },
    )
    return {
      entryName: fuzzyEntry.name,
      fuzzyClassesValues,
    }
  })
}

type decisionAlgorithmProps = {
  valueFuzed: ValueFuzed
  fuzzySystem: FuzzySystem
  wantedCoefficients:
    | WantedCoefficients
    | { quality: number; savingMoney: number }
  Tnorme: 'ProbabilistPondered'
}

/**
  @abstract Calculate the result of a fuzzy system
  @param valueFuzed For each object, there are the entry name and the value which isn't fuze       
  @param fuzzySystem fuzzy system with entry that valueToFuze have
  @param Tnorme str representing the Tnorme used
  @param wantedCoefficients object with coefficients of the client need (saving money, quality or power)
  @returns valueFuze which is the result of the SF
  */
export function decisionAlgorithm({
  valueFuzed,
  fuzzySystem,
  wantedCoefficients,
  Tnorme,
}: decisionAlgorithmProps): FuzzyClassesValue[] {
  const consequences = fuzzySystem.consequences.map(({ name, rules }) => {
    const ruleResults = rules.map(({ precedingEntry }) => {
      const precedingValues = precedingEntry.map(
        ({ entryName, fuzzyClassName }) => {
          const entry = valueFuzed.find((e) => e.entryName === entryName)
          if (!entry) {
            throw new Error('Entry not found in the valueFuzed')
          }
          const fuzzyClass = entry.fuzzyClassesValues.find(
            (fuzzyClass) => fuzzyClass.name === fuzzyClassName,
          )
          if (!fuzzyClass) {
            throw new Error('Fuzzy class not found in the valueFuzed')
          }
          const wantedCoefficient =
            wantedCoefficients[entryName as keyof typeof wantedCoefficients]
          if (wantedCoefficient === undefined) {
            throw new Error(`Coefficient not found for entry: ${entryName}`)
          }
          return {
            valueFuzzyClass: fuzzyClass.value,
            wantedCoefficient,
          }
        },
      )
      if (Tnorme !== 'ProbabilistPondered') {
        throw new Error('Tnorme not implemented')
      }
      return probabilistPondered(precedingValues)
    })
    return { name, value: Math.max(...ruleResults) }
  })
  return consequences
}

/**
    @abstract Calculate the Tnorme pondered probabilist
    @param valuesToPonder values to ponder with their wanted coefficients
    @returns Result of the Tnorme
  */
export function probabilistPondered(
  valuesToPonder: { valueFuzzyClass: number; wantedCoefficient: number }[],
): number {
  let res: number = 1
  for (const { valueFuzzyClass, wantedCoefficient } of valuesToPonder) {
    res = res * Math.max(valueFuzzyClass, 1 - wantedCoefficient)
  }
  return res
}

/**
  @abstract Calculate the barycenter of each class : careful, the name of each entry has to be a number
  @param consequences object list with the name and the value of a fuzzy class
  @returns result of the barycenter function
  */
export function defuzzificationBarycenter(
  consequences: FuzzyClassesValue[],
): number {
  let defuzzification = 0
  let sumCoefficients = 0
  for (const { name, value } of consequences) {
    defuzzification += parseInt(name) * value
    sumCoefficients += value
  }
  defuzzification /= sumCoefficients
  return defuzzification
}
