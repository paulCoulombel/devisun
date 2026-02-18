import {
  decisionAlgorithm,
  defuzzificationBarycenter,
  fuze,
} from './decisionSystem/fuzzyMath'
import { fuzzySystemPanel } from './decisionSystem/fuzzySystemPanel'
import {
  BuildPanelCharacteristicsProps,
  CalculateFuzzyPanelMarkProps,
  ChosenPanel,
  ConstructorPanelCharacteristicsProps,
  DataPanel,
  Obstacle,
  Panel,
  Surface,
} from './type'

export class PanelCharacteristics {
  panels: Panel[]
  distanceBetween2Panels: number
  distanceMinEdgePanel: number
  surfaces: Surface[]
  chosenPanel: ChosenPanel
  chosenPanelData: Panel

  private constructor({
    surfaces,
    chosenPanel,
    powerLimit,
    panelInDatabase,
    distanceBetween2Panels,
    distanceMinEdgePanel,
  }: ConstructorPanelCharacteristicsProps) {
    this.surfaces = surfaces
    this.chosenPanel = chosenPanel
    // We can remove the dataPanel from the constructor if we put it in the calculatePanels parameter
    const dataPanel = panelInDatabase.map((panel) => ({
      ...panel,
      dimension: { X: panel.xDimension, Y: panel.yDimension },
    }))
    this.distanceBetween2Panels = distanceBetween2Panels
    this.distanceMinEdgePanel = distanceMinEdgePanel
    this.panels = this.calculatePanels({ dataPanel, powerLimit })
    if (chosenPanel.automaticChoice) {
      this.chosenPanelData = this.calculateChosenPanel()
    } else {
      const chosenPanelIndex = dataPanel.findIndex(
        (panel) => panel.id === chosenPanel.panelId,
      )
      const totalCount = chosenPanel.characteristicsPerSurface.reduce(
        (sumAcc, { count }) => sumAcc + count,
        0,
      )
      this.chosenPanelData = {
        characteristicsPerSurface: this.panels[
          chosenPanelIndex
        ].characteristicsPerSurface.map((characteristics, index) => {
          return {
            ...characteristics,
            panelCountOnSurface:
              chosenPanel.characteristicsPerSurface[index].count,
            layout: chosenPanel.characteristicsPerSurface[index].orientation,
          }
        }),
        totalCount,
        totalPower: totalCount * dataPanel[chosenPanelIndex].power,
        totalPrice: totalCount * dataPanel[chosenPanelIndex].price,
        current: dataPanel[chosenPanelIndex].current,
        id: dataPanel[chosenPanelIndex].id,
        label: dataPanel[chosenPanelIndex].label,
        model: dataPanel[chosenPanelIndex].model,
        materialGuarantee: dataPanel[chosenPanelIndex].materialGuarantee,
        productionGuarantee: dataPanel[chosenPanelIndex].productionGuarantee,
        mark: dataPanel[chosenPanelIndex].mark,
      }
      const indexChosenPanel = this.panels.findIndex(
        (panel) => panel.id === chosenPanel.panelId,
      )
      this.panels[indexChosenPanel] = this.chosenPanelData
    }
  }

  public static async build({
    surfaces,
    chosenPanel,
    powerLimit,
    panelInDatabase,
    distanceBetween2Panels,
    distanceMinEdgePanel,
  }: BuildPanelCharacteristicsProps) {
    const panelCharacteristics = new PanelCharacteristics({
      surfaces,
      chosenPanel,
      powerLimit,
      panelInDatabase,
      distanceBetween2Panels,
      distanceMinEdgePanel,
    })
    return panelCharacteristics
  }

  /**
  @brief Find the most adapted panel layout on the surface
  @param panelDimension : Object of the panel dimensions
  @param surfaceDimension : Object of the surface dimensions
  @return { layout: "LANDSCAPE" | "PORTRAIT"; count: number } : Object with the panel number and the layout
*/
  private layoutChoice(
    panelDimension: { X: number; Y: number },
    surfaceDimension: { X: number; Y: number },
    obstacles: Obstacle[],
  ): { layout: 'LANDSCAPE' | 'PORTRAIT'; count: number } {
    const panelCountInLandscape = this.panelCountWithObstacle({
      panelDimension,
      surfaceDimension,
      obstacles,
    })
    const panelCountInPortrait = this.panelCountWithObstacle({
      panelDimension: { X: panelDimension.Y, Y: panelDimension.X },
      surfaceDimension,
      obstacles,
    })
    return panelCountInLandscape >= panelCountInPortrait
      ? { layout: 'LANDSCAPE' as const, count: panelCountInLandscape }
      : { layout: 'PORTRAIT' as const, count: panelCountInPortrait }
  }

  /**
  @brief For each panel of the BDD, it calculate all the information that is necessary in our code for each surface
  @param dataPanel : Object of the panel characteristics
  @return Object list. For each panel, there are all the information that we need
*/
  private calculatePanels({
    dataPanel,
    powerLimit,
  }: {
    dataPanel: DataPanel[]
    powerLimit: number
  }): Panel[] {
    return dataPanel.map((panel) => {
      let totalPower = 0
      let totalCount = 0
      let totalPrice = 0
      const characteristicsPerSurface = this.surfaces.map((surface) => {
        let { count, layout } = this.layoutChoice(
          panel.dimension,
          surface.dimension,
          surface.obstacles,
        )
        if ((count + totalCount) * panel.power > powerLimit) {
          count = Math.floor(
            (powerLimit - totalCount * panel.power) / panel.power,
          )
        }
        const totalPriceOnSurface = count * panel.price
        const totalPowerOnSurface = count * panel.power
        const pricePerWc =
          totalPriceOnSurface /
          (totalPowerOnSurface > 0 ? totalPowerOnSurface * 10 ** 3 : 1)
        const weightPerSquaredMeter =
          (count * panel.weight) / (surface.dimension.X * surface.dimension.Y)

        totalPower += totalPowerOnSurface
        totalCount += count
        totalPrice += totalPriceOnSurface
        return {
          panelCountOnSurface: count,
          layout,
          totalPowerOnSurface,
          totalPriceOnSurface,
          pricePerWc,
          weightPerSquaredMeter,
          slope: surface.slope,
          surfaceOrientation: surface.orientation,
          current: panel.current,
        }
      })

      return {
        characteristicsPerSurface,
        totalCount,
        totalPower,
        totalPrice,
        ...panel,
      }
    })
  }

  /**
  @brief Calculate the fuzzy mark of the panel with those characteristics with the fuzzy system
  @param relativeMarkMaterial : mark of the material between 0 and 1 (0 = lowest mark in the BDD, 1 = biggest mark in the BDD) 
  @param relativePower : power between 0 and 1 (0 = lowest power in the BDD, 1 = biggest power in the BDD)
  @param relativePrice : price between 0 and 1 (0 = lowest price in the BDD, 1 = biggest price in the BDD)
  @return Panel mark
*/
  private calculatePanelMark({
    relativeMarkMaterial,
    relativePower,
    relativePrice,
  }: CalculateFuzzyPanelMarkProps): number {
    const startValuePanelResult = [
      {
        entryName: 'power',
        entryValue: relativePower,
      },
      {
        entryName: 'savingMoney',
        entryValue: relativePrice,
      },
      {
        entryName: 'quality',
        entryValue: relativeMarkMaterial,
      },
    ]

    const valuesFuzedPanelResult = fuze(startValuePanelResult, fuzzySystemPanel) //fuze of the power entry with the Max Min-Intersection

    const csqPanelResult = decisionAlgorithm({
      valueFuzed: valuesFuzedPanelResult,
      fuzzySystem: fuzzySystemPanel,
      Tnorme: 'ProbabilistPondered',
      wantedCoefficients: this.chosenPanel.wantedCoefficients,
    })

    // Defuzzification of the result
    const panelResult = defuzzificationBarycenter(csqPanelResult)
    return panelResult
  }

  /**
    @brief Calculate the best panel with the fuzzy system
    @return Best panel
  */
  private calculateChosenPanel(): Panel {
    const biggestPrice = Math.max(
      ...this.panels.map(
        ({ characteristicsPerSurface }) =>
          characteristicsPerSurface[0].pricePerWc,
      ),
    )
    const lowestPrice = Math.min(
      ...this.panels.map(
        ({ characteristicsPerSurface }) =>
          characteristicsPerSurface[0].pricePerWc,
      ),
    )
    const biggestPower = Math.max(
      ...this.panels.map(({ totalPower }) => totalPower),
    )
    const lowestPower = Math.min(
      ...this.panels.map(({ totalPower }) => totalPower),
    )
    const lowestMaterialMark = Math.min(...this.panels.map(({ mark }) => mark))
    const biggestMaterialMark = Math.max(...this.panels.map(({ mark }) => mark))

    const diffPrice =
      biggestPrice - lowestPrice === 0 ? 1 : biggestPrice - lowestPrice
    const diffPower =
      biggestPower - lowestPower === 0 ? 1 : biggestPower - lowestPower
    const diffMaterialMark =
      biggestMaterialMark - lowestMaterialMark === 0
        ? 1
        : biggestMaterialMark - lowestMaterialMark
    let markMax = -1
    let chosenPanel = this.panels[0]
    this.panels.forEach((panel) => {
      const mark = this.calculatePanelMark({
        relativeMarkMaterial:
          ((panel.mark - lowestMaterialMark) / diffMaterialMark) * 0.7,
        relativePower: (panel.totalPower - lowestPower) / diffPower,
        relativePrice:
          ((panel.characteristicsPerSurface[0].pricePerWc - lowestPrice) /
            diffPrice) *
          0.8,
      })
      if (mark > markMax) {
        chosenPanel = panel
        markMax = mark
      }
    })
    return chosenPanel
  }

  /**
  @brief Calculate the maximum number of panels that we can put on the surface
  @param panelDimension
  @param surfaceDimension
  @param obstacles : list of obstacles on the surface
  @return number of panels
  */
  panelCountWithObstacle({
    panelDimension,
    surfaceDimension,
    obstacles,
  }: {
    panelDimension: { X: number; Y: number }
    surfaceDimension: { X: number; Y: number }
    obstacles: Obstacle[]
  }): number {
    const XPanel = panelDimension.X + this.distanceBetween2Panels
    const YPanel = panelDimension.Y + this.distanceBetween2Panels

    const XSurface = surfaceDimension.X + this.distanceBetween2Panels
    const YSurface = surfaceDimension.Y + this.distanceBetween2Panels

    const columnCount = Math.floor(
      (XSurface - 2 * this.distanceMinEdgePanel) / XPanel,
    )
    let panelCount = 0

    // widthUsed is the strip of the surface that is currently treated
    // First strip take into account the distance to the edge and between panels
    const widthUsed = [
      this.distanceMinEdgePanel,
      this.distanceMinEdgePanel + YPanel,
    ]
    while (widthUsed[1] <= YSurface - this.distanceMinEdgePanel) {
      let panelCountOnStrip = 0
      const obstacleOnStrip = obstacles
        .filter(
          (obstacle) =>
            obstacle.offSetY + obstacle.height >= widthUsed[0] &&
            obstacle.offSetY <= widthUsed[1],
        )
        .sort((a, b) => a.offSetX - b.offSetX)

      // obstacles are sorted to have the most left one at the beginning of the array
      if (obstacleOnStrip.length === 0) {
        panelCountOnStrip = columnCount
      } else {
        // Calculate the panel count before the first obstacle
        const panelCountBeforeFirstObstacle = Math.floor(
          (obstacleOnStrip[0].offSetX - this.distanceMinEdgePanel) / XPanel,
        )
        panelCountOnStrip +=
          panelCountBeforeFirstObstacle > 0 ? panelCountBeforeFirstObstacle : 0

        // Calculate the panel count between each obstacle
        obstacleOnStrip.forEach((obstacle, index) => {
          if (index === obstacleOnStrip.length - 1) {
            return
          }
          // Calculate the panel number between this obstacle and the next one
          const panelCountBetweenObstacles = Math.floor(
            (obstacleOnStrip[index + 1].offSetX -
              (obstacle.offSetX + obstacle.width)) /
              XPanel,
          )
          panelCountOnStrip +=
            panelCountBetweenObstacles > 0 ? panelCountBetweenObstacles : 0
        })

        // Calculate the panel count after the last obstacle
        const panelCountAfterLastObstacle = Math.floor(
          (XSurface -
            this.distanceMinEdgePanel -
            (obstacleOnStrip[obstacleOnStrip.length - 1].offSetX +
              obstacleOnStrip[obstacleOnStrip.length - 1].width)) /
            XPanel,
        )
        panelCountOnStrip +=
          panelCountAfterLastObstacle > 0 ? panelCountAfterLastObstacle : 0
      }
      widthUsed[0] += YPanel
      widthUsed[1] += YPanel
      panelCount += panelCountOnStrip
    }
    return panelCount
  }
}
