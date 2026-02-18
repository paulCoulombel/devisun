import { PanelCharacteristics } from '@/objects/PanelCharacteristics'
import { Obstacle } from '@/objects/type'
import { PANEL_ID_MEYER } from '@/prisma/seed.test'
import '@testing-library/jest-dom'

type PanelCountWithObstacleTestCase = {
  description: string
  input: {
    panelDimension: { X: number; Y: number }
    surfaceDimension: { X: number; Y: number }
    obstacles: Obstacle[]
    distanceBetween2Panels: number
    distanceMinEdgePanel: number
  }
  isOutputValid: (panelCount: number) => void
}

const panelCountWithObstacleTestCases: PanelCountWithObstacleTestCase[] = [
  {
    description: 'Surface without obstacles should fit maximum panels',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(32) // 8 panels along X and 4 panels along Y
    },
  },
  {
    description:
      'Surface with single obstacle smaller than a panel and blocking one panel position',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 190, // second panel in first line
          offSetY: 100, // first line of panels
          width: 50,
          height: 50,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(31)
    },
  },
  {
    description:
      'Surface with little obstacle which does not block any panel position',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 165, // between two panels
          offSetY: 100, // first line of panels
          width: 5,
          height: 50,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(32)
    },
  },
  {
    description:
      'Surface with obstacles in the gap the surface edge and first panels',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          // edge to first line of panels
          offSetX: 100,
          offSetY: 0,
          width: 10,
          height: 45,
        },
        {
          // edge to first column of panels
          offSetX: 0, // between two panels
          offSetY: 100, // first line of panels
          width: 40,
          height: 45,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(32)
    },
  },
  {
    description: 'Surface with obstacle at the edge',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 0,
          offSetY: 0,
          width: 100,
          height: 120,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(31)
    },
  },
  {
    description:
      'Surface with an obstacle smaller than a panel and blocking 2 panels on 2 different lines',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          // edge to first line of panels
          offSetX: 165,
          offSetY: 455,
          width: 50,
          height: 20,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(30)
    },
  },
  {
    description:
      'Surface with single obstacle smaller than a panel and blocking two panels on the same line',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 250, // between two panels
          offSetY: 270, // second line of panels
          width: 60,
          height: 50,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(30)
    },
  },
  {
    description:
      'Surface with an obstacle smaller than a panel and between 2 lines and 2 columns',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          // edge to first line of panels
          offSetX: 265,
          offSetY: 455,
          width: 50,
          height: 20,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(28)
    },
  },
  {
    description: 'Surface with multiple obstacles in same strip',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        // block one panel position
        {
          offSetX: 200,
          offSetY: 300,
          width: 50,
          height: 50,
        },

        // block one panel position
        {
          offSetX: 400,
          offSetY: 320,
          width: 80,
          height: 60,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(30)
    },
  },
  {
    description: 'Large obstacle blocking entire strip',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 0,
          offSetY: 300,
          width: 1000,
          height: 100,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(24)
    },
  },
  {
    description:
      'Obstacle with a negative offSetX (valid case because off the rotation of the surface off the gps)',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: -50,
          offSetY: 300,
          width: 70,
          height: 100,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(32)
    },
  },
  {
    description:
      'Obstacle with a negative offSetY (valid case because off the rotation of the surface off the gps)',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 60,
          offSetY: -50,
          width: 70,
          height: 200,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(31)
    },
  },
  {
    description:
      'Obstacle which ends beyond surface dimension (Y) (valid case)',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 100,
          offSetY: 300,
          width: 70,
          height: 1000,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(29)
    },
  },
  {
    description:
      'Obstacle which ends beyond surface dimension (X) (valid case)',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 100,
          offSetY: 300,
          width: 1000,
          height: 50,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(24)
    },
  },
  {
    description: 'Small surface with no space for panels',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 150, Y: 150 },
      obstacles: [],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(0)
    },
  },
  {
    description: 'Exactly one panel fits',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 200, Y: 300 },
      obstacles: [],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(1)
    },
  },
  {
    description: '2 obstacles in same strips',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 200,
          offSetY: 100,
          width: 60,
          height: 40,
        },
        {
          offSetX: 500,
          offSetY: 150,
          width: 100,
          height: 80,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(30)
    },
  },
  {
    description:
      '3 obstacles in same strips and between 2 obstacles their is no space for a panel',
    input: {
      panelDimension: { X: 100, Y: 200 },
      surfaceDimension: { X: 1000, Y: 1000 },
      obstacles: [
        {
          offSetX: 200,
          offSetY: 100,
          width: 60,
          height: 40,
        },
        {
          offSetX: 500,
          offSetY: 150,
          width: 100,
          height: 80,
        },
        {
          offSetX: 0,
          offSetY: 100,
          width: 100,
          height: 150,
        },
      ],
      distanceBetween2Panels: 10,
      distanceMinEdgePanel: 50,
    },
    isOutputValid: (panelCount: number) => {
      expect(panelCount).toBe(29)
    },
  },
]

describe('PanelCharacteristics - panelCountWithObstacle', () => {
  panelCountWithObstacleTestCases.forEach(
    ({ description, input, isOutputValid }) => {
      it(description, async () => {
        const panelCharacteristics = await PanelCharacteristics.build({
          surfaces: [
            {
              dimension: input.surfaceDimension,
              obstacles: input.obstacles,
              slope: 0,
              orientation: 180,
            },
          ],
          chosenPanel: {
            automaticChoice: true,
            wantedCoefficients: {
              savingMoney: 0.3,
              power: 0.5,
              quality: 0.2,
            },
          },
          powerLimit: 10000,
          panelInDatabase: [
            {
              id: PANEL_ID_MEYER,
              label: 'Test Panel',
              model: 'TEST-100',
              power: 0.43,
              price: 500,
              mark: 4.5,
              current: 10,
              weight: 20,
              materialGuarantee: 25,
              productionGuarantee: 20,
              xDimension: input.panelDimension.X,
              yDimension: input.panelDimension.Y,
            },
          ],
          distanceBetween2Panels: input.distanceBetween2Panels,
          distanceMinEdgePanel: input.distanceMinEdgePanel,
        })
        // The panel count is stored in the first panel's first surface characteristics
        const actualCount = panelCharacteristics.panelCountWithObstacle({
          panelDimension: input.panelDimension,
          surfaceDimension: input.surfaceDimension,
          obstacles: input.obstacles,
        })
        isOutputValid(actualCount)
      })
    },
  )
})
