import { InverterCharacteristics } from '@/objects/InverterCharacteristics'
import { InverterCombination } from '@/objects/type'
import '@testing-library/jest-dom'

type InvertersList = {
  id: string
  model: string
  power: number
  price: number
  label: string
  mark: number
}
type BestInverterCombinationsTestCase = {
  description: string
  input: {
    invertersList: InvertersList[]
    totalPower: number
    installInverterPrice: number
  }
  isOutputValid: (combination: InverterCombination) => void
}

const bestInverterCombinationsTestCase: BestInverterCombinationsTestCase[] = [
  {
    description: 'The total power is lower than the smallest inverter',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 35,
          price: 1000,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 50,
          price: 2000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 15,
      installInverterPrice: 1500,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 1000 + 1500,
        isMicroInverter: false,
        listInverters: [
          {
            id: '1',
            count: 1,
            model: 'Inverter 1',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description: 'Inverters are not in the same order as previous test',
    input: {
      invertersList: [
        {
          id: '2',
          model: 'Inverter 2',
          power: 50,
          price: 2000,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '1',
          model: 'Inverter 1',
          power: 35,
          price: 1000,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 15,
      installInverterPrice: 1500,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 1000 + 1500,
        isMicroInverter: false,
        listInverters: [
          {
            id: '1',
            count: 1,
            model: 'Inverter 1',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description: 'The total power is equal to the smallest inverter',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 35,
          price: 1000,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 50,
          price: 2000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 35,
      installInverterPrice: 1500,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 1000 + 1500,
        isMicroInverter: false,
        listInverters: [
          {
            id: '1',
            count: 1,
            model: 'Inverter 1',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'The total power is between the smallest and the second smallest inverter, choosing the second one (cheaper)',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 35,
          price: 1000,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 50,
          price: 2000,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 40,
      installInverterPrice: 1500,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 2000 + 1500,
        isMicroInverter: false,
        listInverters: [
          {
            id: '2',
            count: 1,
            model: 'Inverter 2',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'It needs 2 smallest inverters to cover the total power and it is cheaper than other combinations',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 35,
          price: 500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 50,
          price: 2200,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 40,
      installInverterPrice: 200,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 2 * (500 + 200),
        isMicroInverter: false,
        listInverters: [
          {
            id: '1',
            count: 2,
            model: 'Inverter 1',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'It needs 2 smallest inverters to cover the total power or just the second one (cheaper)',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 35,
          price: 500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 50,
          price: 2200,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 40,
      installInverterPrice: 1500,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 2200 + 1500,
        isMicroInverter: false,
        listInverters: [
          {
            id: '2',
            count: 1,
            model: 'Inverter 2',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'It needs 1 smallest inverters and 1 second inverter to cover the total power or 1 third inverter (cheaper)',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 10,
          price: 500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 30,
          price: 1500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 35,
      installInverterPrice: 1500,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 3000 + 1500,
        isMicroInverter: false,
        listInverters: [
          {
            id: '3',
            count: 1,
            model: 'Inverter 3',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'It needs 1 smallest inverters and 1 second inverter to cover the total power (cheaper) or 1 third inverter',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 10,
          price: 500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 30,
          price: 1500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 35,
      installInverterPrice: 500,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 1500 + 500 + 2 * 500,
        isMicroInverter: false,
        listInverters: [
          {
            id: '1',
            count: 1,
            model: 'Inverter 1',
          },
          {
            id: '2',
            count: 1,
            model: 'Inverter 2',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'It needs 1 smallest inverters and 1 biggest inverter to cover the total power',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 10,
          price: 500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 30,
          price: 1500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 80,
      installInverterPrice: 1000,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 3000 + 500 + 2 * 1000,
        isMicroInverter: false,
        listInverters: [
          {
            id: '1',
            count: 1,
            model: 'Inverter 1',
          },
          {
            id: '3',
            count: 1,
            model: 'Inverter 3',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'It needs 1 second smallest inverters and 1 biggest inverter to cover the total power',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 10,
          price: 500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 30,
          price: 1500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 100,
      installInverterPrice: 1000,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 3000 + 1500 + 2 * 1000,
        isMicroInverter: false,
        listInverters: [
          {
            id: '2',
            count: 1,
            model: 'Inverter 2',
          },
          {
            id: '3',
            count: 1,
            model: 'Inverter 3',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
  {
    description:
      'It needs 2 smallest smallest inverters and 1 biggest inverter to cover the total power',
    input: {
      invertersList: [
        {
          id: '1',
          model: 'Inverter 1',
          power: 10,
          price: 500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '2',
          model: 'Inverter 2',
          power: 30,
          price: 1500,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '3',
          model: 'Inverter 3',
          power: 75,
          price: 3000,
          label: 'Label 1',
          mark: 4.5,
        },
        {
          id: '4',
          model: 'Inverter 4',
          power: 100,
          price: 4000,
          label: 'Label 1',
          mark: 4.5,
        },
      ],
      totalPower: 115,
      installInverterPrice: 400,
    },
    isOutputValid: (combination: InverterCombination) => {
      const expected: InverterCombination = {
        totalPrice: 4000 + 2 * 500 + 3 * 400,
        isMicroInverter: false,
        listInverters: [
          {
            id: '1',
            count: 2,
            model: 'Inverter 1',
          },
          {
            id: '4',
            count: 1,
            model: 'Inverter 4',
          },
        ],
        label: 'Label 1',
        mark: 4.5,
      }
      expect(combination).toEqual(expected)
    },
  },
]

describe('Best inverter combinations', () => {
  bestInverterCombinationsTestCase.forEach(
    ({ description, isOutputValid, input }) => {
      it(description, async () => {
        const inverterObject = await InverterCharacteristics.build({
          availableInverters: input.invertersList.map(
            ({ id, model, power, price, label, mark }) => ({
              id,
              model,
              power,
              price,
              label,
              mark,
              currentMPP: 40,
              entry: 5,
              isMicroInverter: false,
              stringPerEntry: 4,
              tensionMPPMax: 500,
              tensionMPPMin: 200,
            }),
          ),
          chosenInverter: {
            automaticChoice: true,
            wantedCoefficients: { savingMoney: 0.8, quality: 0.2 },
          },
          installInverterPrice: input.installInverterPrice,
          totalPower: input.totalPower,
          totalPanelCount: input.totalPower * 2, // Dummy value
        })
        isOutputValid(inverterObject.chosenInverterCombination) // Just one label so the chosenCombination is the one we want
      })
    },
  )
})
