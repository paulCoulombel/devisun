import { Consequence, FuzzySystem } from './fuzzyMath'

const entriesPanelResult = [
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
  {
    name: 'power',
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

const consequencesPanelResult: Consequence[] = [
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
  { name: '5', rules: [] },
  {
    name: '6',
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
const generalRulePower = {
  large: 2,
  medium: 1,
  small: 0,
}

for (const [qualityFuzzyClass, qualityValue] of Object.entries(
  generalRuleQuality,
)) {
  for (const [priceFuzzyClass, priceValue] of Object.entries(
    generalRulePrice,
  )) {
    for (const [powerFuzzyClass, powerValue] of Object.entries(
      generalRulePower,
    )) {
      const consequenceValue = qualityValue + priceValue + powerValue
      const precedingEntry = [
        {
          entryName: 'quality',
          fuzzyClassName: qualityFuzzyClass,
        },
        {
          entryName: 'savingMoney',
          fuzzyClassName: priceFuzzyClass,
        },
        {
          entryName: 'power',
          fuzzyClassName: powerFuzzyClass,
        },
      ]
      consequencesPanelResult[consequenceValue].rules.push({
        precedingEntry,
        consequence: consequenceValue.toString(),
      })
    }
  }
}

export const fuzzySystemPanel: FuzzySystem = {
  name: 'Panel result',
  entries: entriesPanelResult,
  consequences: consequencesPanelResult,
}
