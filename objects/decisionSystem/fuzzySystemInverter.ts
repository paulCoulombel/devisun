import { Consequence, FuzzySystem } from './fuzzyMath'

const entriesInverterResult = [
  {
    name: 'quality',
    lowerBound: 0,
    upperBound: 1,
    fuzzyClasses: [
      {
        name: 'small',
        fuzzyClass: {
          type: 'Triangular',
          coefficients: [-0.1, 0, 0.5, 1],
        },
      },
      {
        name: 'medium',
        fuzzyClass: {
          type: 'Triangular',
          coefficients: [0, 0.5, 1, 1],
        },
      },
      {
        name: 'large',
        fuzzyClass: {
          type: 'Triangular',
          coefficients: [0.5, 1, 1.1, 1],
        },
      },
    ],
  },
  {
    name: 'savingMoney',
    lowerBound: 0,
    upperBound: 1,
    fuzzyClasses: [
      {
        name: 'small',
        fuzzyClass: {
          type: 'Triangular',
          coefficients: [-0.1, 0, 0.5, 1],
        },
      },
      {
        name: 'medium',
        fuzzyClass: {
          type: 'Triangular',
          coefficients: [0, 0.5, 1, 1],
        },
      },
      {
        name: 'large',
        fuzzyClass: {
          type: 'Triangular',
          coefficients: [0.5, 1, 1.1, 1],
        },
      },
    ],
  },
]

const consequencesInverterResult: Consequence[] = [
  {
    name: '0',
    rules: [],
  },
  {
    name: '1',
    rules: [],
  },
  {
    name: '2',
    rules: [],
  },
  {
    name: '3',
    rules: [],
  },
  {
    name: '4',
    rules: [],
  },
]

const generalRuleQuality = {
  large: 2,
  medium: 1,
  small: 0,
}
const generalRulePrice = {
  large: 0,
  medium: 1,
  small: 2,
}

for (const [qualityFuzzyClass, qualityValue] of Object.entries(
  generalRuleQuality,
)) {
  for (const [priceFuzzyClass, priceValue] of Object.entries(
    generalRulePrice,
  )) {
    const consequenceValue = qualityValue + priceValue
    const precedingEntry = [
      {
        entryName: 'quality',
        fuzzyClassName: qualityFuzzyClass,
      },
      {
        entryName: 'savingMoney',
        fuzzyClassName: priceFuzzyClass,
      },
    ]
    consequencesInverterResult[consequenceValue].rules.push({
      precedingEntry,
      consequence: consequenceValue.toString(),
    })
  }
}

export const inverterFuzzySystem: FuzzySystem = {
  name: 'Inverter result',
  entries: entriesInverterResult,
  consequences: consequencesInverterResult,
}
