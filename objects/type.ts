import { PvgisData } from '@/API/pvgis/schema'
import { Tuple } from '@/type-helpers'
import { z } from 'zod'
import { ACCableCalculator } from './calculator/ACCableCalculator'
import { ComplianceCertificateCalculator } from './calculator/ComplianceCertificateCalculator'
import { DCCableCalculator } from './calculator/DCCableCalculator'
import { DesignOfficeCalculator } from './calculator/DesignOfficeCalculator'
import { EarthedSocketCalculator } from './calculator/EarthedSocketCalculator'
import { FuseBoxCalculator } from './calculator/FuseBoxCalculator'
import { GroundBondCalculator } from './calculator/GroundBondCalculator'
import { ImplementationCalculator } from './calculator/ImplementationCalculator'
import { SecurityCalculator } from './calculator/SecurityCalculator'
import { SitePreparationCalculator } from './calculator/SitePreparationCalculator'
import { StructureCalculator } from './calculator/StructureCalculator'
import { WasteManagementCalculator } from './calculator/WasteManagementCalculator'
import { DataChartsObject } from './dataCharts/dataCharts'
import { InverterCharacteristics } from './InverterCharacteristics'
import { PanelCharacteristics } from './PanelCharacteristics'
import { RentabilityExcessReselling } from './rentability/RentabilityExcessReselling'
import { RentabilitySelfSubsistence } from './rentability/RentabilitySelfSubsistence'
import { RentabilityTotalReselling } from './rentability/RentabilityTotalReselling'
import { Route } from './Route'

export interface BuildACCableCalculatorProps {
  totalPanelCount: number
  cableDistance: number
  organizationId: string
  isTriPhase: boolean
  panelCurrent: number
}
export interface ConstructorACCableCalculatorProps {
  totalPanelCount: number
  cableDistance: number
  isTriPhase: boolean
  panelCurrent: number
}
export interface InitACCableCalculatorProps {
  organizationId: string
}

export interface BuildComplianceCertificateCalculatorProps {
  totalPower: number
  organizationId: string
  complianceCertificateFixedPrice: number
}
export interface ConstructorComplianceCertificateCalculatorProps {
  complianceCertificateFixedPrice: number
}
export interface InitComplianceCertificateCalculatorProps {
  organizationId: string
  totalPower: number
}

export interface BuildDCCableCalculatorProps {
  panelCount: number
  isMicroInverter: boolean
  pricePerMeterDCCable: number
  timePerMicroDCCable: number
  timePerStringDCCable: number
}
export interface ConstructorDCCableCalculatorProps {
  panelCount: number
  isMicroInverter: boolean
  pricePerMeterDCCable: number
  timePerMicroDCCable: number
  timePerStringDCCable: number
}
export interface InitDCCableCalculatorProps {
  organizationId: string
}

export interface BuildDesignOfficeCalculatorProps {
  designOfficePrice: number
}
export interface ConstructorDesignOfficeCalculatorProps {
  designOfficePrice: number
}
export interface BuildEarthedSocketCalculatorProps {
  earthedSocketPrice: number
}
export interface ConstructorEarthedSocketCalculatorProps {
  earthedSocketPrice: number
}

export interface BuildFuseBoxCalculatorProps {
  totalPower: number
  organizationId: string
  fuseBoxConnectedPrice: number
}
export interface ConstructorFuseBoxCalculatorProps {
  fuseBoxConnectedPrice: number
  totalPower: number
}
export interface InitFuseBoxCalculatorProps {
  organizationId: string
  totalPower: number
}

export interface BuildGroundBondCalculatorProps {
  panelCount: number
  groundBondPricePerPanel: number
}
export interface ConstructorGroundBondCalculatorProps {
  panelCount: number
  groundBondPricePerPanel: number
}
export interface InitGroundBondCalculatorProps {
  organizationId: string
}

export interface BuildImplementationCalculatorProps {
  implementationPrice: number
}
export interface ConstructorImplementationCalculatorProps {
  implementationPrice: number
}

export interface BuildSecurityCalculatorProps {
  totalPower: number
  securityPricePerkWc: number
}
export interface ConstructorSecurityCalculatorProps {
  totalPower: number
  securityPricePerkWc: number
}
export interface InitSecurityCalculatorProps {
  organizationId: string
}

export interface BuildSitePreparationCalculatorProps {
  sitePreparationPrice: number
}
export interface ConstructorSitePreparationCalculatorProps {
  sitePreparationPrice: number
}

export interface BuildStructureCalculatorProps {
  totalPower: number
  panelCount: number
  isMicroInverter: boolean
  structure: DataStructure
}
export interface ConstructorStructureCalculatorProps {
  panelCount: number
  isMicroInverter: boolean
  structure: DataStructure
  totalPower: number
}
export type Structure = {
  label: string
  timePerMicro: number
  timePerPanel: number
  timePerInverter: number
  price: number
  id: string
}
export type DataStructure = {
  label: string
  timePerMicro: number
  timePerPanel: number
  timePerInverter: number
  pricePerWc: number
  id: string
}
export interface BuildWasteManagementCalculatorProps {
  wasteManagementPrice: number
}
export interface ConstructorWasteManagementCalculatorProps {
  wasteManagementPrice: number
}
export interface ConstructorRentabilityProps {
  totalPrice: number
  annualProduction: number
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
}

export type BuildRentabilityExcessResellingProps = {
  totalPrice: number
  annualProduction: number
  totalPower: number
  annualElectricityPriceGrowth: Tuple<20, number>
  batteryPrice: number
  isVirtualBattery: boolean
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
  individualElectricityPrice: IndividualElectricityPrice
  proportionProductionConsumed: ProportionProductionConsumption
}

export type ConstructorRentabilityExcessResellingProps = {
  totalPrice: number
  annualProduction: number
  annualElectricityPriceGrowth: Tuple<20, number>
  batteryPrice: number
  isVirtualBattery: boolean
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
  individualElectricityPrice: IndividualElectricityPrice
  proportionProductionConsumed: ProportionProductionConsumption
}

export interface InitRentabilityExcessResellingProps {
  totalPower: number
}

export type BuildRentabilitySelfSubsistenceProps = {
  totalPrice: number
  annualProduction: number
  totalPower: number
  annualElectricityPriceGrowth: Tuple<20, number>
  batteryPrice: number
  isVirtualBattery: boolean
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
  individualElectricityPrice: IndividualElectricityPrice
  proportionProductionConsumed: ProportionProductionConsumption
}

export type ConstructorRentabilitySelfSubsistenceProps = {
  totalPrice: number
  annualProduction: number
  annualElectricityPriceGrowth: Tuple<20, number>
  batteryPrice: number
  isVirtualBattery: boolean
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
  individualElectricityPrice: IndividualElectricityPrice
  proportionProductionConsumed: ProportionProductionConsumption
}

export interface InitRentabilitySelfSubsistenceProps {
  totalPower: number
}

export interface BuildTotalResellingProps {
  totalPrice: number
  totalPower: number
  annualProduction: number
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
}
export interface ConstructorTotalResellingProps {
  totalPrice: number
  annualProduction: number
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
}
export interface InitTotalResellingProps {
  totalPower: number
}

export interface ConstructorStateSubsidiesProps {
  totalPower: number
}

export interface BuildStateSubsidiesExcessResellingProps {
  totalPower: number
}
export interface ConstructorStateSubsidiesExcessResellingProps {
  totalPower: number
}

export interface BuildStateSubsidiesSelfSubsistenceProps {
  totalPower: number
}
export interface ConstructorStateSubsidiesSelfSubsistenceProps {
  totalPower: number
}

export interface BuildStateSubsidiesTotalResellingProps {
  totalPower: number
}
export interface ConstructorStateSubsidiesTotalResellingProps {
  totalPower: number
}

export interface BuildInverterCharacteristicsProps {
  totalPanelCount: number
  totalPower: number
  chosenInverter: ChosenInverter
  installInverterPrice: number
  availableInverters: {
    label: string
    model: string
    mark: number
    power: number
    price: number
    isMicroInverter: boolean
    entry: number
    stringPerEntry: number
    currentMPP: number
    tensionMPPMin: number
    tensionMPPMax: number
    id: string
  }[]
}
export interface ConstructorInverterCharacteristicsProps {
  totalPanelCount: number
  totalPower: number
  chosenInverter: ChosenInverter
  installInverterPrice: number
  availableInverters: {
    label: string
    model: string
    mark: number
    power: number
    price: number
    isMicroInverter: boolean
    entry: number
    stringPerEntry: number
    currentMPP: number
    tensionMPPMin: number
    tensionMPPMax: number
    id: string
  }[]
}
export type CalculateFuzzyInverterMarkProps = {
  relativeMaterialMark: number
  relativePrice: number
}
export type InverterCombination = {
  label: string
  listInverters: {
    id: string
    count: number
    model: string
  }[]
  totalPrice: number
  mark: number
  isMicroInverter: boolean
}
export type InverterDataDisplay = {
  label: string
  listInverters: { model: string; count: number }[]
  totalPrice: number
  mark: number
  isMicroInverter: boolean
  isChosen: boolean
}
export type DataInverter = {
  label: string
  id: string
  power: number
  price: number
  mark: number
  model: string
}

export interface BuildPanelCharacteristicsProps {
  surfaces: Surface[]
  chosenPanel: ChosenPanel
  powerLimit: number
  panelInDatabase: {
    model: string
    label: string
    power: number
    xDimension: number
    yDimension: number
    price: number
    weight: number
    materialGuarantee: number
    productionGuarantee: number
    mark: number
    id: string
    current: number
  }[]
  distanceBetween2Panels: number
  distanceMinEdgePanel: number
}
export interface ConstructorPanelCharacteristicsProps {
  surfaces: Surface[]
  chosenPanel: ChosenPanel
  powerLimit: number
  panelInDatabase: {
    model: string
    label: string
    power: number
    xDimension: number
    yDimension: number
    price: number
    weight: number
    materialGuarantee: number
    productionGuarantee: number
    mark: number
    id: string
    current: number
  }[]
  distanceBetween2Panels: number
  distanceMinEdgePanel: number
}

export type CalculateFuzzyPanelMarkProps = {
  relativeMarkMaterial: number
  relativePower: number
  relativePrice: number
}
export type DataPanel = {
  model: string
  label: string
  power: number
  dimension: { X: number; Y: number }
  price: number
  weight: number
  mark: number
  materialGuarantee: number
  productionGuarantee: number
  id: string
  current: number
}
export type Panel = {
  model: string
  label: string
  characteristicsPerSurface: CharacteristicsPerSurface[]
  totalPower: number
  totalPrice: number
  totalCount: number
  materialGuarantee: number
  productionGuarantee: number
  mark: number
  id: string
  current: number
}
export interface PanelDataDisplay extends CharacteristicsPerSurface {
  isChosen: boolean
  model: string
  label: string
}
export type Obstacle = {
  offSetX: number
  offSetY: number
  width: number
  height: number
}
export type CharacteristicsPerSurface = {
  panelCountOnSurface: number
  totalPriceOnSurface: number
  totalPowerOnSurface: number
  pricePerWc: number
  layout: string
  weightPerSquaredMeter: number
  slope: number
  surfaceOrientation: number
}
export type Surface = {
  dimension: {
    X: number
    Y: number
  }
  slope: number
  orientation: number
  obstacles: Obstacle[]
}

export interface BuildRouteProps {
  drivingDistanceInKm: number
  drivingTimeInMinutes: number
  timeOnSite: number
  routePricePerKm: number
}
export interface ConstructorRouteProps {
  drivingDistanceInKm: number
  drivingTimeInMinutes: number
  timeOnSite: number
  routePricePerKm: number
}

export type WantedCoefficients = {
  savingMoney: number
  quality: number
  power: number
}

type BuildGlobalDRBaseProps = {
  surfaces: Surface[]
  cableDistance: number
  structureId: string
  drivingDistanceInKm: number
  drivingTimeInMinutes: number
  organizationId: string
  installationLatitude: number
  installationLongitude: number
  powerLimit: number
  priceLimit?: number
  installationPowerForPvgisProduction: number
  hourlyProduction?: HourlyProduction
  needPvgisApiCall: boolean
  isFittingPriceLimit: boolean
  battery: {
    capacityInkWh: number
    isVirtual: boolean
    price: number
  }
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
  chosenInverter: ChosenInverter
  chosenPanel: ChosenPanel
  quickQuoteId?: string
}

export type BuildGlobalDRProps =
  | (BuildGlobalDRBaseProps & {
      isConsentGiven: true
      hourlyConsumption: HourlyConsumption
      individualElectricityPrice?: IndividualElectricityPriceInDB
    })
  | (BuildGlobalDRBaseProps & {
      isConsentGiven: false
    })

export type IndividualElectricityPriceInDB =
  | {
      contractType: 'NoDifferentiation'
      price?: number
    }
  | {
      contractType: 'OffPeaks'
      price?: {
        HC: number
        HP: number
      }
      offPeakSlots: { start: number; end: number }[] // Array of off-peak time slots (in minutes)
    }
  | {
      contractType: 'OffPeaks2Seasons'
      price?: {
        HCB: number
        HCH: number
        HPH: number
        HPB: number
      }
      offPeakSlots: { start: number; end: number }[] // Array of off-peak time slots (in minutes)
    }
export type IndividualElectricityPrice =
  Required<IndividualElectricityPriceInDB>

export type ProportionProductionConsumption =
  | {
      contractType: 'NoDifferentiation'
      proportion: number
    }
  | {
      contractType: 'OffPeaks'
      proportion: {
        HC: number
        HP: number
      }
    }
  | {
      contractType: 'OffPeaks2Seasons'
      proportion: {
        HCB: number
        HCH: number
        HPH: number
        HPB: number
      }
    }

export interface ConstructorGlobalDRProps {
  powerLimit: number
  priceLimit?: number
  battery: {
    capacityInkWh: number
    isVirtual: boolean
    price: number
  }
  organizationId: string
  installationLatitude: number
  installationLongitude: number
  isConsentGiven: boolean
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
}
export type InitGlobalDRBaseProps = {
  surfaces: Surface[]
  cableDistance: number
  structureId: string
  drivingDistanceInKm: number
  drivingTimeInMinutes: number
  powerLimit: number
  priceLimit?: number
  needPvgisApiCall: boolean
  installationPowerForPvgisProduction: number
  hourlyProduction?: HourlyProduction
  isFittingPriceLimit: boolean
  chosenInverter: ChosenInverter
  chosenPanel: ChosenPanel
  quickQuoteId?: string
}

export type InitGlobalDRProps =
  | (InitGlobalDRBaseProps & {
      isConsentGiven: true
      hourlyConsumption: HourlyConsumption
      individualElectricityPrice?: IndividualElectricityPriceInDB
    })
  | (InitGlobalDRBaseProps & {
      isConsentGiven: false
    })

export interface FinalPageInverterFormat {
  label: string
  models_number: string
  totalPrice: string
  isMicroInverter: boolean
}

export type ChosenPanel =
  | {
      automaticChoice: false
      panelId: string
      characteristicsPerSurface: {
        orientation: 'LANDSCAPE' | 'PORTRAIT'
        count: number
      }[]
      wantedCoefficients: WantedCoefficients
    }
  | {
      automaticChoice: true
      wantedCoefficients: WantedCoefficients
    }

export type ChosenInverter =
  | {
      automaticChoice: false
      invertersCombination: {
        inverterId: string
        count: number
      }[]
      wantedCoefficients: { savingMoney: number; quality: number }
    }
  | {
      automaticChoice: true
      wantedCoefficients: { savingMoney: number; quality: number }
    }

export type FinalPageCalculationResults = {
  battery: {
    capacityInkWh: number
    isVirtual: boolean
    price: number
  }
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
  priceLimit?: number
  powerLimit: number
  totalPower: number
  totalPrice: number
  excessReselling:
    | {
        rentability: {
          years: number
          months: number
        }
        stateSubsidies: number
        cumulativeIncomesNoLoan: Tuple<240, number>
        cumulativeIncomesWithLoan?: Tuple<240, number>
      }
    | { stateSubsidies: number }
  selfSubsistence:
    | {
        rentability: {
          years: number
          months: number
        }
        stateSubsidies: number
        cumulativeIncomesNoLoan: Tuple<240, number>
        cumulativeIncomesWithLoan?: Tuple<240, number>
      }
    | { stateSubsidies: number }
  totalReselling: {
    rentability: {
      years: number
      months: number
    }
    stateSubsidies: number
    cumulativeIncomesNoLoan: Tuple<240, number>
    cumulativeIncomesWithLoan?: Tuple<240, number>
  }
  surfacesCount: number
  panels: (Panel & { isChosen: boolean })[]
  inverters: InverterDataDisplay[]
  chosenInverter: ChosenInverter
  chosenPanel: ChosenPanel
  infoSurfaces: {
    dimension: {
      X: number
      Y: number
    }
    orientation: number
    slope: number
    obstacles: {
      width: number
      height: number
      offSetX: number
      offSetY: number
    }[]
  }[]
  structureLabel: string
  distanceCableAC: number
  pvArrayPrice: number
  fuseBoxPrice: number
  laborPrice: number
  inverterPrice: number
  cablePrice: number
  otherPrice: number
}

type ChartsCalculationResultsBase = {
  consumptionProductionAverage: ConsumptionProductionAverage
  monthlyTotalConsumptionProduction: MonthlyTotalConsumptionProduction
  batteryLevel?: BatteryLevel
  batteryCapacityInkWh: number
}
export type ChartsCalculationResults =
  | (ChartsCalculationResultsBase & {
      proportionProductionConsumed: ProportionProductionConsumption
      proportionConsumptionProduced: ProportionProductionConsumption
      proportionConsumptionBought: ProportionProductionConsumption
      proportionProductionLost: ProportionProductionConsumption
      isIndividualPriceDefined: true
    })
  | (ChartsCalculationResultsBase & { isIndividualPriceDefined: false })

export type BuildPieChartsProps = {
  proportionProductionConsumed: ProportionProductionConsumption
  proportionConsumptionProduced: ProportionProductionConsumption
  proportionConsumptionBought: ProportionProductionConsumption
  proportionProductionLost: ProportionProductionConsumption
}
export type ConstructorPieChartsProps = {
  proportionProductionConsumed: ProportionProductionConsumption
  proportionConsumptionProduced: ProportionProductionConsumption
  proportionConsumptionBought: ProportionProductionConsumption
  proportionProductionLost: ProportionProductionConsumption
}

type BuildDataChartsBaseProps = {
  batteryCapacityInkWh: number
  batteryLevel?: BatteryLevel
  monthlyTotalConsumptionProduction: MonthlyTotalConsumptionProduction
  consumptionProductionAverage: ConsumptionProductionAverage
}
export type BuildDataChartsProps =
  | (BuildDataChartsBaseProps & {
      isConsentGiven: true
      proportionProductionConsumed: ProportionProductionConsumption
      proportionConsumptionProduced: ProportionProductionConsumption
      proportionConsumptionBought: ProportionProductionConsumption
      proportionProductionLost: ProportionProductionConsumption
    })
  | (BuildDataChartsBaseProps & {
      isConsentGiven: false
    })

type ConstructorDataChartsBaseProps = {
  batteryCapacityInkWh: number
  batteryLevel?: BatteryLevel
  consumptionProductionAverage: ConsumptionProductionAverage
  monthlyTotalConsumptionProduction: MonthlyTotalConsumptionProduction
}
export type ConstructorDataChartsProps =
  | (ConstructorDataChartsBaseProps & {
      isConsentGiven: true
      proportionProductionConsumed: ProportionProductionConsumption
      proportionConsumptionProduced: ProportionProductionConsumption
      proportionConsumptionBought: ProportionProductionConsumption
      proportionProductionLost: ProportionProductionConsumption
    })
  | (ConstructorDataChartsBaseProps & {
      isConsentGiven: false
    })

export type InitDataChartsProps = {
  consumptionProduction: ConsumptionProduction
}

export type BuildAreaChartsProps = {
  consumptionProductionAverage: ConsumptionProductionAverage
  batteryLevel?: BatteryLevel
  batteryCapacityInkWh: number
}
export type ConstructorAreaChartsProps = {
  consumptionProductionAverage: ConsumptionProductionAverage
  batteryLevel?: BatteryLevel
  batteryCapacityInkWh: number
}

export type BuildBarChartsProps = {
  monthlyTotalConsumptionProduction: MonthlyTotalConsumptionProduction
}
export type ConstructorBarChartsProps = {
  monthlyTotalConsumptionProduction: MonthlyTotalConsumptionProduction
}

export type PriceDetails = {
  pvArrayPrice: number
  laborPrice: number
  otherPrice: number
  fuseBoxPrice: number
  inverterPrice: number
  cablePrice: number
}

export const enedisDataSchema = z.object({
  meter_reading: z.object({
    usage_point_id: z.string(),
    interval_reading: z.array(
      z.object({
        value: z.string(),
        date: z.string(),
        interval_length: z.string(),
      }),
    ),
  }),
})
export type EnedisData = z.infer<typeof enedisDataSchema>

export type Month =
  | 'january'
  | 'february'
  | 'march'
  | 'april'
  | 'may'
  | 'june'
  | 'july'
  | 'august'
  | 'september'
  | 'october'
  | 'november'
  | 'december'

export type ConsumptionProductionAverage = {
  month: Month
  consumption: number[]
  production: number[]
  firstWeekConsumption: number[][]
}[]

export type HourlyProduction = {
  date: Date
  production: Tuple<24, number>
}[]
export type HourlyConsumption = {
  date: Date
  consumption: Tuple<24, number>
}[]
export type ConsumptionProduction = {
  date: Date
  consumption: Tuple<24, number>
  production: Tuple<24, number>
}[]

export type MonthlyTotalConsumptionProduction = {
  month: Month
  consumption: number
  production: number
}[]

export type BatteryLevel = {
  date: Date
  level: number // Battery level at the end of the day
}[]

export type firstWeekConsumption = {
  month: Month
  consumption: number[][]
}[]

export type GetDataProps = {
  installationProduction: PvgisData
}

export type GlobalDRNoUndefined = {
  panelCharacteristics: Required<PanelCharacteristics>
  inverterCharacteristics: Required<InverterCharacteristics>
  ACCableCalculator: ACCableCalculator
  DCCableCalculator: DCCableCalculator
  complianceCertificateCalculator: ComplianceCertificateCalculator
  fuseBoxCalculator: FuseBoxCalculator
  wasteManagementCalculator: WasteManagementCalculator
  groundBondCalculator: GroundBondCalculator
  designOfficeCalculator: DesignOfficeCalculator
  implementationCalculator: ImplementationCalculator
  sitePreparationCalculator: SitePreparationCalculator
  earthedSocketCalculator: EarthedSocketCalculator
  securityCalculator: SecurityCalculator
  structureCalculator: Required<StructureCalculator>
  route: Route
  rentabilityTotalReselling: RentabilityTotalReselling
  rentabilityExcessReselling?: RentabilityExcessReselling
  rentabilitySelfSubsistence?: RentabilitySelfSubsistence
  timeSpentOnSite: number
  timeSpentOnWorkShop: number
  totalPrice: number
  minutelyRate: number
  dataCharts: DataChartsObject
  consumptionProduction: ConsumptionProduction
  battery: {
    capacityInkWh: number
    isVirtual: boolean
    price: number
  }
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }
  priceLimit?: number
  powerLimit: number
  organizationId: string
  installationLatitude: number
  installationLongitude: number

  calculateExcessResellingRentabilityPaybackPeriod: () => {
    years: number
    months: number
  }
  calculateTotalResellingRentabilityPaybackPeriod: () => {
    years: number
    months: number
  }
  calculateSelfSubsistenceRentabilityPaybackPeriod: () => {
    years: number
    months: number
  }
  calculateStateSubsidiesSelfSubsistence: (
    totalPower: number,
  ) => Promise<number>
  calculateStateSubsidiesExcessReselling: (
    totalPower: number,
  ) => Promise<number>
  calculateStateSubsidiesTotalReselling: () => number
  getChartsInformation: () => ChartsCalculationResults
  getFinalPageInformation: () => Promise<FinalPageCalculationResults>
  calculateTotalPrice: () => number
  computePriceDetails: () => PriceDetails
}

export type ComputePowerLimitFromPriceProps = {
  surfaces: Surface[]
  cableDistance: number
  structureId: string
  drivingDistanceInKm: number
  drivingTimeInMinutes: number
  powerLimit: number
  priceLimit: number
  chosenPanel: ChosenPanel
  chosenInverter: ChosenInverter
}

declare global {
  namespace PrismaJson {
    type IndividualElectricityPriceInDB =
      | {
          contractType: 'NoDifferentiation'
          price?: number
        }
      | {
          contractType: 'OffPeaks'
          price?: {
            HC: number
            HP: number
          }
          offPeakSlots: { start: number; end: number }[] // Array of off-peak time slots (in minutes)
        }
      | {
          contractType: 'OffPeaks2Seasons'
          price?: {
            HCB: number
            HCH: number
            HPH: number
            HPB: number
          }
          offPeakSlots: { start: number; end: number }[] // Array of off-peak time slots (in minutes)
        }
    type ProportionProductionConsumption =
      | {
          contractType: 'NoDifferentiation'
          proportion: number
        }
      | {
          contractType: 'OffPeaks'
          proportion: {
            HC: number
            HP: number
          }
        }
      | {
          contractType: 'OffPeaks2Seasons'
          proportion: {
            HCB: number
            HCH: number
            HPH: number
            HPB: number
          }
        }
  }
}
