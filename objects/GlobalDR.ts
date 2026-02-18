import { fetchPvgisData } from '@/API/pvgis/hourlyProduction'
import { PvgisData } from '@/API/pvgis/schema'
import { prisma } from '@/lib/prisma'
import { customRoundFloat } from '@/lib/utils/formatters'
import { Tuple } from '@/type-helpers'
import {
  eachDayOfInterval,
  format,
  getDay,
  getHours,
  getMonth,
  set,
  startOfMonth,
  subDays,
  subYears,
} from 'date-fns'
import { InverterCharacteristics } from './InverterCharacteristics'
import { PanelCharacteristics } from './PanelCharacteristics'
import { Route } from './Route'
import { ACCableCalculator } from './calculator/ACCableCalculator'
import { CalculatorTemplate } from './calculator/CalculatorTemplate'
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
import { AreaChartsObject } from './dataCharts/areaCharts'
import { BarChartsObject } from './dataCharts/barCharts'
import { DataChartsObject } from './dataCharts/dataCharts'
import { PieChartsObject } from './dataCharts/pieChart'
import { RentabilityExcessReselling } from './rentability/RentabilityExcessReselling'
import { RentabilitySelfSubsistence } from './rentability/RentabilitySelfSubsistence'
import { RentabilityTotalReselling } from './rentability/RentabilityTotalReselling'
import {
  BuildGlobalDRProps,
  ChartsCalculationResults,
  ComputePowerLimitFromPriceProps,
  ConstructorGlobalDRProps,
  ConsumptionProduction,
  FinalPageCalculationResults,
  GlobalDRNoUndefined,
  IndividualElectricityPrice,
  InitGlobalDRProps,
} from './type'

export class GlobalDR {
  panelCharacteristics?: PanelCharacteristics
  inverterCharacteristics?: InverterCharacteristics
  ACCableCalculator?: ACCableCalculator
  complianceCertificateCalculator?: ComplianceCertificateCalculator
  DCCableCalculator?: DCCableCalculator
  fuseBoxCalculator?: FuseBoxCalculator
  wasteManagementCalculator?: WasteManagementCalculator
  groundBondCalculator?: GroundBondCalculator
  designOfficeCalculator?: DesignOfficeCalculator
  implementationCalculator?: ImplementationCalculator
  sitePreparationCalculator?: SitePreparationCalculator
  earthedSocketCalculator?: EarthedSocketCalculator
  securityCalculator?: SecurityCalculator
  structureCalculator?: StructureCalculator
  route?: Route
  rentabilityTotalReselling?: RentabilityTotalReselling
  rentabilityExcessReselling?: RentabilityExcessReselling
  rentabilitySelfSubsistence?: RentabilitySelfSubsistence
  dataCharts?: DataChartsObject
  timeSpentOnSite?: number
  timeSpentOnWorkShop?: number
  totalPrice?: number
  minutelyRate?: number
  consumptionProduction?: ConsumptionProduction
  organizationId: string
  installationLatitude: number
  installationLongitude: number
  powerLimit: number
  priceLimit?: number
  isConsentGiven: boolean
  battery: {
    capacityInkWh: number
    price: number
    isVirtual: boolean
  }
  bankLoan?: {
    amount: number
    duration: number
    rate: number
  }

  private constructor({
    organizationId,
    installationLatitude,
    installationLongitude,
    powerLimit,
    priceLimit,
    battery,
    isConsentGiven,
    bankLoan,
  }: ConstructorGlobalDRProps) {
    this.powerLimit = powerLimit
    this.priceLimit = priceLimit
    this.organizationId = organizationId
    this.installationLatitude = installationLatitude
    this.installationLongitude = installationLongitude
    this.battery = battery
    this.isConsentGiven = isConsentGiven
    this.bankLoan = bankLoan
  }

  private async init({
    surfaces,
    cableDistance,
    structureId,
    drivingDistanceInKm,
    drivingTimeInMinutes,
    powerLimit,
    priceLimit,
    hourlyProduction,
    needPvgisApiCall,
    isFittingPriceLimit,
    chosenPanel,
    chosenInverter,
    installationPowerForPvgisProduction,
    quickQuoteId,
    ...propsIsConsentGiven
  }: InitGlobalDRProps) {
    // Every organization has a power max authorized by a certification
    const organizationInformation = await prisma.organization.findUnique({
      where: {
        id: this.organizationId,
      },
      select: {
        minutelyRateInEuro: true,
        annualElectricityPriceGrowth: true,
        complianceCertificateFixedPrice: true,
        fuseBoxConnectionPrice: true,
        dataInverter: {
          select: {
            currentMPP: true,
            tensionMPPMax: true,
            tensionMPPMin: true,
            entry: true,
            stringPerEntry: true,
            label: true,
            model: true,
            mark: true,
            power: true,
            price: true,
            isMicroInverter: true,
            id: true,
          },
        },
        dataPanel: {
          select: {
            model: true,
            label: true,
            power: true,
            xDimension: true,
            yDimension: true,
            price: true,
            weight: true,
            mark: true,
            materialGuarantee: true,
            productionGuarantee: true,
            id: true,
            current: true,
          },
        },
        structure: {
          where: {
            id: structureId,
          },
          select: {
            timePerInverter: true,
            label: true,
            timePerMicro: true,
            timePerPanel: true,
            pricePerWc: true,
            id: true,
          },
        },
        designOfficePrice: true,
        distanceBetween2Panels: true,
        distanceMinEdgePanel: true,
        earthedSocketPrice: true,
        fuseBoxVariablePrices: true,
        groundBondPricePerPanel: true,
        implementationPrice: true,
        latitudeWorkshop: true,
        longitudeWorkshop: true,
        pricePerMeterDCCable: true,
        timePerMicroInverterDCCable: true,
        timePerStringDCCable: true,
        routePricePerKm: true,
        wasteManagementPrice: true,
        securityPricePerkWc: true,
        sitePreparationPrice: true,
      },
    })
    if (
      !organizationInformation ||
      organizationInformation.structure.length !== 1
    )
      throw new Error(
        'Organization information to create the quick quote not found',
      )
    if (priceLimit && priceLimit > 0) {
      // If the user has set a price limit, we compute the power limit from the price limit
      // During the quick quote creation only the power can be limited so we need to compute
      // the power limit from the price limit
      // If it is the powerLimit which is the limiting factor, this function will return the powerLimit value
      powerLimit = await this.computePowerLimitFromPrice({
        priceLimit,
        powerLimit,
        surfaces,
        cableDistance,
        drivingDistanceInKm,
        drivingTimeInMinutes,
        structureId,
        chosenInverter,
        chosenPanel,
      })
    }
    this.panelCharacteristics = await PanelCharacteristics.build({
      surfaces,
      chosenPanel,
      powerLimit,
      panelInDatabase: organizationInformation.dataPanel,
      distanceBetween2Panels: organizationInformation.distanceBetween2Panels,
      distanceMinEdgePanel: organizationInformation.distanceMinEdgePanel,
    })
    if (!this.panelCharacteristics.chosenPanel)
      throw new Error('PanelCharacteristics not found')
    this.inverterCharacteristics = await InverterCharacteristics.build({
      chosenInverter,
      installInverterPrice:
        organizationInformation.structure[0].timePerInverter *
        organizationInformation.minutelyRateInEuro,
      availableInverters: organizationInformation.dataInverter,
      totalPanelCount: this.panelCharacteristics.chosenPanelData.totalCount,
      totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
    })

    if (!this.inverterCharacteristics.chosenInverterCombination)
      throw new Error('inverterCharacteristics not found')

    this.ACCableCalculator = await ACCableCalculator.build({
      totalPanelCount: this.panelCharacteristics.chosenPanelData.totalCount,
      organizationId: this.organizationId,
      cableDistance,
      isTriPhase: true,
      panelCurrent: this.panelCharacteristics.chosenPanelData.current,
    })

    this.complianceCertificateCalculator =
      await ComplianceCertificateCalculator.build({
        totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
        organizationId: this.organizationId,
        complianceCertificateFixedPrice:
          organizationInformation.complianceCertificateFixedPrice,
      })
    this.DCCableCalculator = await DCCableCalculator.build({
      isMicroInverter:
        this.inverterCharacteristics.chosenInverterCombination.isMicroInverter,
      panelCount: this.panelCharacteristics.chosenPanelData.totalCount,
      pricePerMeterDCCable: organizationInformation.pricePerMeterDCCable,
      timePerMicroDCCable: organizationInformation.timePerMicroInverterDCCable,
      timePerStringDCCable: organizationInformation.timePerStringDCCable,
    })
    this.fuseBoxCalculator = await FuseBoxCalculator.build({
      totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
      organizationId: this.organizationId,
      fuseBoxConnectedPrice: organizationInformation.fuseBoxConnectionPrice,
    })
    this.wasteManagementCalculator = await WasteManagementCalculator.build({
      wasteManagementPrice: organizationInformation.wasteManagementPrice,
    })
    this.groundBondCalculator = await GroundBondCalculator.build({
      panelCount: this.panelCharacteristics.chosenPanelData.totalCount,
      groundBondPricePerPanel: organizationInformation.groundBondPricePerPanel,
    })

    this.designOfficeCalculator = await DesignOfficeCalculator.build({
      designOfficePrice: organizationInformation.designOfficePrice,
    })
    this.implementationCalculator = await ImplementationCalculator.build({
      implementationPrice: organizationInformation.implementationPrice,
    })
    this.sitePreparationCalculator = await SitePreparationCalculator.build({
      sitePreparationPrice: organizationInformation.sitePreparationPrice,
    })
    this.earthedSocketCalculator = await EarthedSocketCalculator.build({
      earthedSocketPrice: organizationInformation.earthedSocketPrice,
    })
    this.securityCalculator = await SecurityCalculator.build({
      securityPricePerkWc: organizationInformation.securityPricePerkWc,
      totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
    })
    this.structureCalculator = await StructureCalculator.build({
      totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
      panelCount: this.panelCharacteristics.chosenPanelData.totalCount,
      isMicroInverter:
        this.inverterCharacteristics.chosenInverterCombination.isMicroInverter,
      structure: organizationInformation.structure[0],
    })
    this.timeSpentOnSite = this.calculateTotalTimeSpentOnSite()

    this.route = await Route.build({
      drivingDistanceInKm,
      drivingTimeInMinutes,
      timeOnSite: this.timeSpentOnSite,
      routePricePerKm: organizationInformation.routePricePerKm,
    })
    this.timeSpentOnWorkShop = this.calculateTimeSpentOnWorkShop()
    if (!this.route) throw new Error('Route not found')

    this.minutelyRate = organizationInformation.minutelyRateInEuro

    this.totalPrice = this.calculateTotalPrice()
    if (!this.totalPrice) throw new Error('Total price not found')
    if (quickQuoteId) {
      prisma.quickQuote.update({
        where: {
          id: quickQuoteId,
        },
        data: { totalPrice: this.totalPrice },
      })
    }
    if (isFittingPriceLimit) return

    if (needPvgisApiCall) {
      // When we create the globalDR object, or the power of the panels changes
      const loss = 14 // Loss in %, recommended by PVGIS (change to include shade)
      const surfacesProduction: PvgisData[] = []

      for (const surface of this.panelCharacteristics.chosenPanelData
        .characteristicsPerSurface) {
        // Need a for loop because of the async function
        const pvgisData = await fetchPvgisData({
          input: {
            longitude: this.installationLongitude,
            latitude: this.installationLatitude,
            aspect: surface.surfaceOrientation,
            power: surface.totalPowerOnSurface,
            loss,
            pvTechChoice: 'crystSi',
            slope: surface.slope,
          },
        })
        if (!pvgisData) throw new Error('Pvgis data not found')
        surfacesProduction.push(pvgisData)
      }

      const installationProduction = surfacesProduction.reduce(
        (total, currentValue, index) => {
          if (index === 0) return total
          for (let i = 0; i < currentValue.length; i++) {
            total[i].hourlyPower += currentValue[i].hourlyPower
          }
          return total
        },
        surfacesProduction[0],
      )

      this.consumptionProduction = eachDayOfInterval({
        // Obtaining the date of one year ago
        // Obtaining the date of the last year's same month as the current one
        start: startOfMonth(subYears(new Date(), 1)),
        end: subDays(startOfMonth(new Date()), 1),
      }).map((day) => {
        // For each month of the year
        // We stock the hourly data of the production for each day of the
        let startIndex = installationProduction.findIndex(({ time }) => {
          const [datePart, timePart] = time.split(':')
          const monthIndex = parseInt(datePart.slice(4, 6), 10) - 1 // Months are 0-indexed
          const dayNumber = parseInt(datePart.slice(6, 8), 10)
          const date2 = new Date(day)
          return dayNumber === getDay(date2) && monthIndex === getMonth(date2)
        })
        if (startIndex === -1) {
          startIndex = installationProduction.findIndex(({ time }) => {
            const [datePart, timePart] = time.split(':')
            const monthIndex = parseInt(datePart.slice(4, 6), 10) - 1 // Months are 0-indexed
            const dayNumber = parseInt(datePart.slice(6, 8), 10)
            const date2 = new Date(day)
            return (
              dayNumber === getDay(date2) + 1 && monthIndex === getMonth(date2)
            )
          })
        }
        const productionOfThatDay = installationProduction
          .slice(startIndex - 3, startIndex + 21)
          .map((hourlyPvgisProduction) => hourlyPvgisProduction.hourlyPower)
        let consumptionOfThatDay = new Array(24).fill(0) as Tuple<24, number>
        if (
          propsIsConsentGiven.isConsentGiven &&
          propsIsConsentGiven.hourlyConsumption
        ) {
          consumptionOfThatDay =
            propsIsConsentGiven.hourlyConsumption.find(
              ({ date }) =>
                getDay(day) === getDay(date) &&
                getMonth(day) === getMonth(date),
            )?.consumption ?? (new Array(24).fill(0) as Tuple<24, number>)
        }
        return {
          date: day,
          production: productionOfThatDay as Tuple<24, number>,

          // If the user has not given his consent with Enedis, we set the consumption to 0
          consumption: consumptionOfThatDay,
        }
      })
    } else {
      if (!hourlyProduction) throw new Error('Hourly production not found')

      this.consumptionProduction = hourlyProduction.map(
        ({ date, production: hourlyProductionOfThatDay }) => {
          return {
            date,
            production: hourlyProductionOfThatDay.map((value) => {
              if (!this.panelCharacteristics?.chosenPanelData)
                throw new Error('Panel data not found')
              return (
                (value *
                  this.panelCharacteristics?.chosenPanelData.totalPower) /
                installationPowerForPvgisProduction
              )
            }) as Tuple<24, number>,

            // If the user has not given his consent with Enedis, we set the consumption to 0
            consumption: propsIsConsentGiven.isConsentGiven
              ? propsIsConsentGiven.hourlyConsumption?.find(
                  ({ date: hourlyConsumptionDate }) =>
                    getDay(hourlyConsumptionDate) === getDay(date) &&
                    getMonth(hourlyConsumptionDate) === getMonth(date),
                )?.consumption || (new Array(24).fill(0) as Tuple<24, number>)
              : (new Array(24).fill(0) as Tuple<24, number>),
          }
        },
      )
    }
    if (!this.consumptionProduction)
      throw new Error('ConsumptionProduction not found')

    const annualProduction = this.consumptionProduction.reduce(
      (acc, value) =>
        acc +
        value.production.reduce((accDay, dayValue) => accDay + dayValue, 0),
      0,
    ) // in Wh

    if (
      propsIsConsentGiven.isConsentGiven &&
      propsIsConsentGiven.individualElectricityPrice?.price
    ) {
      // For data chart and rentability (excess rentability and self subsistence)
      const proportions =
        this.battery.capacityInkWh !== 0
          ? PieChartsObject.computePercentagesUsedWithBattery({
              consumptionProduction: this.consumptionProduction,
              batteryCapacityInkWh: this.battery.capacityInkWh,
              contractType:
                propsIsConsentGiven.individualElectricityPrice.contractType,
              offPeakSlots:
                propsIsConsentGiven.individualElectricityPrice.contractType ===
                  'OffPeaks2Seasons' ||
                propsIsConsentGiven.individualElectricityPrice.contractType ===
                  'OffPeaks'
                  ? propsIsConsentGiven.individualElectricityPrice.offPeakSlots
                  : undefined,
            })
          : PieChartsObject.computePercentagesUsed({
              consumptionProduction: this.consumptionProduction,
              contractType:
                propsIsConsentGiven.individualElectricityPrice.contractType,
              offPeakSlots:
                propsIsConsentGiven.individualElectricityPrice.contractType ===
                  'OffPeaks' ||
                propsIsConsentGiven.individualElectricityPrice.contractType ===
                  'OffPeaks2Seasons'
                  ? propsIsConsentGiven.individualElectricityPrice.offPeakSlots
                  : undefined,
            })
      const consumptionProductionAverage =
        AreaChartsObject.computeAverageConsumptionProduction(
          this.consumptionProduction,
        )
      const monthlyTotalConsumptionProduction =
        BarChartsObject.getMonthlyTotalConsumptionProduction(
          this.consumptionProduction,
        )
      this.dataCharts = DataChartsObject.build({
        batteryCapacityInkWh: this.battery.capacityInkWh,
        consumptionProductionAverage,
        monthlyTotalConsumptionProduction,
        isConsentGiven: propsIsConsentGiven.isConsentGiven,
        ...proportions,
      })

      this.rentabilityExcessReselling = await RentabilityExcessReselling.build({
        proportionProductionConsumed: proportions.proportionProductionConsumed,
        individualElectricityPrice:
          propsIsConsentGiven.individualElectricityPrice as IndividualElectricityPrice, // We checked that the price was defined
        totalPrice: this.totalPrice,
        totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
        annualProduction,
        annualElectricityPriceGrowth:
          organizationInformation.annualElectricityPriceGrowth as Tuple<
            20,
            number
          >,
        batteryPrice: this.battery.price,
        isVirtualBattery: this.battery.isVirtual,
        bankLoan: this.bankLoan,
      })
      this.rentabilitySelfSubsistence = await RentabilitySelfSubsistence.build({
        proportionProductionConsumed: proportions.proportionProductionConsumed,
        individualElectricityPrice:
          propsIsConsentGiven.individualElectricityPrice as IndividualElectricityPrice, // We checked that the price was defined
        totalPrice: this.totalPrice,
        totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
        annualProduction,
        annualElectricityPriceGrowth:
          organizationInformation.annualElectricityPriceGrowth as Tuple<
            20,
            number
          >,
        batteryPrice: this.battery.price,
        isVirtualBattery: this.battery.isVirtual,
        bankLoan: this.bankLoan,
      })
    } else {
      const monthlyTotalConsumptionProduction =
        BarChartsObject.getMonthlyTotalConsumptionProduction(
          this.consumptionProduction,
        )
      const consumptionProductionAverage =
        AreaChartsObject.computeAverageConsumptionProduction(
          this.consumptionProduction,
        )
      this.dataCharts = DataChartsObject.build({
        batteryCapacityInkWh: this.battery.capacityInkWh,
        monthlyTotalConsumptionProduction,
        isConsentGiven: false, // No individual price <=> no consent
        consumptionProductionAverage,
      })
    }
    this.rentabilityTotalReselling = await RentabilityTotalReselling.build({
      totalPrice: this.totalPrice,
      totalPower: this.panelCharacteristics.chosenPanelData.totalPower,
      annualProduction,
      bankLoan: this.bankLoan,
    })
  }

  static async build({
    organizationId,
    surfaces,
    cableDistance,
    structureId,
    drivingDistanceInKm,
    drivingTimeInMinutes,
    installationLatitude,
    installationLongitude,
    powerLimit,
    priceLimit,
    battery,
    hourlyProduction,
    needPvgisApiCall,
    isFittingPriceLimit,
    bankLoan,
    chosenInverter,
    chosenPanel,
    installationPowerForPvgisProduction,
    quickQuoteId,
    ...propsIsConsentGiven
  }: BuildGlobalDRProps) {
    const globalDR = new GlobalDR({
      organizationId,
      installationLatitude,
      installationLongitude,
      powerLimit,
      priceLimit,
      battery,
      bankLoan,
      isConsentGiven: propsIsConsentGiven.isConsentGiven,
    })
    await globalDR.init({
      surfaces,
      cableDistance,
      structureId,
      drivingDistanceInKm,
      drivingTimeInMinutes,
      powerLimit,
      priceLimit,
      installationPowerForPvgisProduction,
      hourlyProduction,
      needPvgisApiCall,
      isFittingPriceLimit,
      chosenInverter,
      chosenPanel,
      quickQuoteId,
      ...propsIsConsentGiven,
    })
    return globalDR as GlobalDRNoUndefined
  }

  async getFinalPageInformation(): Promise<FinalPageCalculationResults> {
    const globalQuickQuote = quickQuoteIsValid(this)
    const dataInverter = await prisma.dataInverter.findMany({
      where: {
        organizationId: this.organizationId,
      },
      select: {
        model: true,
        id: true,
      },
    })
    if (!dataInverter) throw new Error('Data inverter not found')
    const priceDetails = globalQuickQuote.computePriceDetails()
    return {
      chosenPanel: globalQuickQuote.panelCharacteristics.chosenPanel,
      chosenInverter: globalQuickQuote.inverterCharacteristics.chosenInverter,
      battery: globalQuickQuote.battery,
      bankLoan: globalQuickQuote.bankLoan,
      priceLimit: globalQuickQuote.priceLimit,
      powerLimit: globalQuickQuote.powerLimit,
      totalPower:
        globalQuickQuote.panelCharacteristics.chosenPanelData.totalPower,
      totalPrice: customRoundFloat(globalQuickQuote.totalPrice, 4),
      excessReselling: globalQuickQuote.rentabilityExcessReselling
        ? {
            rentability:
              globalQuickQuote.calculateExcessResellingRentabilityPaybackPeriod(),
            stateSubsidies:
              await globalQuickQuote.calculateStateSubsidiesExcessReselling(
                globalQuickQuote.panelCharacteristics.chosenPanelData
                  .totalPower,
              ),
            cumulativeIncomesWithLoan:
              globalQuickQuote.rentabilityExcessReselling.calculateCumulativeIncomesWithLoan(),
            cumulativeIncomesNoLoan:
              globalQuickQuote.rentabilityExcessReselling.calculateCumulativeIncomesNoLoan(),
          }
        : {
            stateSubsidies:
              await globalQuickQuote.calculateStateSubsidiesExcessReselling(
                globalQuickQuote.panelCharacteristics.chosenPanelData
                  .totalPower,
              ),
          },
      totalReselling: {
        rentability:
          globalQuickQuote.calculateTotalResellingRentabilityPaybackPeriod(),
        stateSubsidies:
          globalQuickQuote.calculateStateSubsidiesTotalReselling(),
        cumulativeIncomesWithLoan:
          globalQuickQuote.rentabilityTotalReselling.calculateCumulativeIncomesWithLoan(),
        cumulativeIncomesNoLoan:
          globalQuickQuote.rentabilityTotalReselling.calculateCumulativeIncomesNoLoan(),
      },
      selfSubsistence: globalQuickQuote.rentabilitySelfSubsistence
        ? {
            rentability:
              globalQuickQuote.calculateSelfSubsistenceRentabilityPaybackPeriod(),
            stateSubsidies:
              await globalQuickQuote.calculateStateSubsidiesSelfSubsistence(
                globalQuickQuote.panelCharacteristics.chosenPanelData
                  .totalPower,
              ),
            cumulativeIncomesWithLoan:
              globalQuickQuote.rentabilitySelfSubsistence.calculateCumulativeIncomesWithLoan(),
            cumulativeIncomesNoLoan:
              globalQuickQuote.rentabilitySelfSubsistence.calculateCumulativeIncomesNoLoan(),
          }
        : {
            stateSubsidies:
              await globalQuickQuote.calculateStateSubsidiesSelfSubsistence(
                globalQuickQuote.panelCharacteristics.chosenPanelData
                  .totalPower,
              ),
          },
      panels: globalQuickQuote.panelCharacteristics.panels.map((panel) => ({
        ...panel,
        isChosen:
          panel.id ===
          globalQuickQuote.panelCharacteristics?.chosenPanelData.id,
      })),
      surfacesCount: globalQuickQuote.panelCharacteristics.surfaces.length,
      infoSurfaces: globalQuickQuote.panelCharacteristics.surfaces,

      distanceCableAC: globalQuickQuote.ACCableCalculator.cableDistance,
      structureLabel: globalQuickQuote.structureCalculator.structure.label,
      inverters:
        globalQuickQuote.inverterCharacteristics.inverterCombinations.map(
          (inverter) => ({
            ...inverter,
            isChosen:
              JSON.stringify(inverter.listInverters) ===
              JSON.stringify(
                globalQuickQuote.inverterCharacteristics
                  ?.chosenInverterCombination.listInverters,
              ),
          }),
        ),
      ...priceDetails,
    }
  }

  computePriceDetails(): {
    pvArrayPrice: number
    laborPrice: number
    otherPrice: number
    fuseBoxPrice: number
    inverterPrice: number
    cablePrice: number
  } {
    if (
      !this.panelCharacteristics?.chosenPanel ||
      !this.structureCalculator ||
      !this.ACCableCalculator ||
      !this.DCCableCalculator ||
      !this.fuseBoxCalculator ||
      !this.inverterCharacteristics?.chosenInverterCombination ||
      !this.wasteManagementCalculator ||
      !this.route ||
      !this.timeSpentOnSite ||
      !this.minutelyRate ||
      !this.timeSpentOnWorkShop ||
      !this.complianceCertificateCalculator ||
      !this.designOfficeCalculator ||
      !this.earthedSocketCalculator ||
      !this.groundBondCalculator ||
      !this.implementationCalculator ||
      !this.securityCalculator ||
      !this.sitePreparationCalculator
    ) {
      throw new Error('Data for details price missing')
    }

    return {
      pvArrayPrice:
        this.panelCharacteristics.chosenPanelData.totalPrice +
        this.structureCalculator.calculateEquipmentPrice(),
      laborPrice:
        (this.timeSpentOnWorkShop + this.timeSpentOnSite) * this.minutelyRate,
      fuseBoxPrice: this.fuseBoxCalculator.calculateEquipmentPrice(),
      inverterPrice:
        this.inverterCharacteristics.chosenInverterCombination.totalPrice,
      cablePrice:
        this.ACCableCalculator.calculateEquipmentPrice() +
        this.DCCableCalculator.calculateEquipmentPrice(),
      otherPrice:
        this.complianceCertificateCalculator.calculateEquipmentPrice() +
        this.designOfficeCalculator.calculateEquipmentPrice() +
        this.earthedSocketCalculator.calculateEquipmentPrice() +
        this.groundBondCalculator.calculateEquipmentPrice() +
        this.implementationCalculator.calculateEquipmentPrice() +
        this.securityCalculator.calculateEquipmentPrice() +
        this.sitePreparationCalculator.calculateEquipmentPrice() +
        this.wasteManagementCalculator.calculateEquipmentPrice() +
        this.route.calculateEquipmentPrice(),
    }
  }

  /**
   * @brief Computes the power limit from the price limit
   * @param priceLimit The price limit not to exceed
   * @param powerLimit The power limit not to exceed
   * @param All parameters needed to create a GlobalDR except those for the rentability section
   * @return The power limit which gives a price close to the price limit
   */
  async computePowerLimitFromPrice({
    powerLimit,
    priceLimit,
    ...props
  }: ComputePowerLimitFromPriceProps): Promise<number> {
    const firstQuickQuote = await GlobalDR.build({
      ...props,
      organizationId: this.organizationId,
      installationLatitude: this.installationLatitude,
      installationLongitude: this.installationLongitude,
      powerLimit,
      battery: this.battery,
      isFittingPriceLimit: true,

      // Don't need parameters below
      isConsentGiven: false,
      needPvgisApiCall: false,
      installationPowerForPvgisProduction: 1,
    })
    // Testing if it is the powerLimit which is the limiting factor or not
    if (firstQuickQuote.totalPrice < priceLimit) return powerLimit

    const roundToUpperSlice = (value: number, slice: number) => {
      return Math.ceil(value / slice) * slice
    }

    // Apply a dichotomy on the power limit to find the power limit which gives a price close to the price limit
    // Each loop, we create a GlobalDR object with a specific power and compare its price with the priceLimit value
    let powerMin = 0
    let powerMax =
      firstQuickQuote.panelCharacteristics.chosenPanelData.totalPower
    while (powerMax - powerMin > 0.1) {
      const powerMean = (powerMax - powerMin) / 2 + powerMin
      const quickQuoteTest = await GlobalDR.build({
        ...props,
        organizationId: this.organizationId,
        installationLatitude: this.installationLatitude,
        installationLongitude: this.installationLongitude,
        powerLimit: powerMean,
        battery: this.battery,
        isFittingPriceLimit: true,

        // Don't need parameters below
        isConsentGiven: false,
        needPvgisApiCall: false,
        installationPowerForPvgisProduction: 1,
      })
      if (
        roundToUpperSlice(priceLimit, 500) ===
        roundToUpperSlice(quickQuoteTest.totalPrice, 500)
      ) {
        return powerMean
      }
      if (priceLimit < quickQuoteTest.totalPrice) {
        powerMax = powerMean
      } else {
        powerMin = powerMean
      }
    }
    return (powerMax - powerMin) / 2 + powerMin
  }

  getChartsInformation(): ChartsCalculationResults {
    if (!this.dataCharts) throw new Error('Data charts not found')

    if (this.dataCharts.pieCharts) {
      return {
        consumptionProductionAverage:
          this.dataCharts.areaCharts.consumptionProductionAverage,
        monthlyTotalConsumptionProduction:
          this.dataCharts.barCharts.monthlyTotalConsumptionProduction,
        batteryLevel: this.dataCharts.areaCharts.batteryLevel,
        batteryCapacityInkWh: this.battery.capacityInkWh,
        isIndividualPriceDefined: true,
        proportionConsumptionProduced:
          this.dataCharts.pieCharts.proportionConsumptionProduced,
        proportionProductionConsumed:
          this.dataCharts.pieCharts.proportionProductionConsumed,
        proportionConsumptionBought:
          this.dataCharts.pieCharts.proportionConsumptionBought,
        proportionProductionLost:
          this.dataCharts.pieCharts.proportionProductionLost,
      }
    }

    return {
      consumptionProductionAverage:
        this.dataCharts.areaCharts.consumptionProductionAverage,
      monthlyTotalConsumptionProduction:
        this.dataCharts.barCharts.monthlyTotalConsumptionProduction,
      batteryLevel: this.dataCharts.areaCharts.batteryLevel,
      batteryCapacityInkWh: this.battery.capacityInkWh,
      isIndividualPriceDefined: false,
    }
  }

  calculateTotalPrice(): number {
    if (
      !this.panelCharacteristics?.chosenPanel ||
      !this.inverterCharacteristics?.chosenInverterCombination ||
      !this.minutelyRate ||
      !this.timeSpentOnSite ||
      !this.timeSpentOnWorkShop
    )
      throw new Error(
        'PanelCharacteristics, InverterCharacteristics, timeSpentOnSite, timeSpentOnWorkShop or minutelyRate not found',
      )
    const chemicalBatteryPrice = this.battery.isVirtual ? 0 : this.battery.price
    const priceNoMethod =
      this.panelCharacteristics.chosenPanelData.totalPrice +
      this.inverterCharacteristics.chosenInverterCombination.totalPrice +
      this.timeSpentOnSite * this.minutelyRate +
      this.timeSpentOnWorkShop * this.minutelyRate +
      chemicalBatteryPrice

    const totalPrice = (
      [
        'ACCableCalculator',
        'DCCableCalculator',
        'complianceCertificateCalculator',
        'designOfficeCalculator',
        'earthedSocketCalculator',
        'fuseBoxCalculator',
        'groundBondCalculator',
        'implementationCalculator',
        'securityCalculator',
        'sitePreparationCalculator',
        'structureCalculator',
        'wasteManagementCalculator',
        'route',
      ] as (keyof GlobalDR)[]
    ).reduce((acc, globalDRVariableString) => {
      if (
        !this[globalDRVariableString] ||
        typeof (this[globalDRVariableString] as CalculatorTemplate)
          .calculateEquipmentPrice !== 'function'
      ) {
        throw new Error(`${globalDRVariableString} not found`)
      }
      const price = (
        this[globalDRVariableString] as CalculatorTemplate
      ).calculateEquipmentPrice()
      return acc + price
    }, priceNoMethod)
    return totalPrice
  }

  calculateTotalTimeSpentOnSite(): number {
    const timeSpentOnSite = (
      [
        'ACCableCalculator',
        'complianceCertificateCalculator',
        'DCCableCalculator',
        'designOfficeCalculator',
        'earthedSocketCalculator',
        'fuseBoxCalculator',
        'groundBondCalculator',
        'implementationCalculator',
        'securityCalculator',
        'sitePreparationCalculator',
        'structureCalculator',
        'wasteManagementCalculator',
      ] as (keyof GlobalDR)[]
    ).reduce((acc, globalDRVariableString) => {
      if (
        !this[globalDRVariableString] ||
        typeof (this[globalDRVariableString] as any)
          .calculateTimeSpentOnSite !== 'function'
      ) {
        throw new Error(`${globalDRVariableString} not found`)
      }
      const time = (
        this[globalDRVariableString] as any
      ).calculateTimeSpentOnSite()
      return acc + time
    }, 0)
    return timeSpentOnSite
  }

  calculateTimeSpentOnWorkShop(): number {
    const timeSpentOnWorkShop = (
      [
        'ACCableCalculator',
        'complianceCertificateCalculator',
        'DCCableCalculator',
        'designOfficeCalculator',
        'earthedSocketCalculator',
        'fuseBoxCalculator',
        'groundBondCalculator',
        'implementationCalculator',
        'securityCalculator',
        'sitePreparationCalculator',
        'structureCalculator',
        'wasteManagementCalculator',
        'route',
      ] as (keyof GlobalDR)[]
    ).reduce((acc, globalDRVariableString) => {
      if (
        !this[globalDRVariableString] ||
        typeof (this[globalDRVariableString] as any)
          .calculateTimeSpentOnWorkShop !== 'function'
      ) {
        throw new Error(`${globalDRVariableString} not found`)
      }
      const time = (
        this[globalDRVariableString] as any
      ).calculateTimeSpentOnWorkShop()
      return acc + time
    }, 0)
    return timeSpentOnWorkShop
  }

  calculateExcessResellingRentabilityPaybackPeriod() {
    if (!this.rentabilityExcessReselling)
      throw new Error('Rentability excess reselling not found')
    const { years, months } =
      this.rentabilityExcessReselling.calculatePaybackPeriod()
    return {
      years,
      months,
    }
  }
  calculateTotalResellingRentabilityPaybackPeriod() {
    if (!this.rentabilityTotalReselling)
      throw new Error('Rentability total reselling not found')
    const { years, months } =
      this.rentabilityTotalReselling.calculatePaybackPeriod()
    return {
      years,
      months,
    }
  }
  calculateSelfSubsistenceRentabilityPaybackPeriod() {
    if (!this.rentabilitySelfSubsistence)
      throw new Error('Rentability excess reselling not found')
    const { years, months } =
      this.rentabilitySelfSubsistence.calculatePaybackPeriod()
    return {
      years,
      months,
    }
  }

  calculateExcessResellingPaybackPerYear(): number[] {
    if (!this.rentabilityExcessReselling)
      throw new Error('Rentability excess reselling not found')
    return this.rentabilityExcessReselling.calculatePaybackPerMonth()
  }
  calculateTotalResellingPaybackPerYear(): number[] {
    if (!this.rentabilityTotalReselling)
      throw new Error('Rentability total reselling not found')
    return this.rentabilityTotalReselling.calculatePaybackPerMonth()
  }
  calculateSelfSubsistencePaybackPerYear(): number[] {
    if (!this.rentabilitySelfSubsistence)
      throw new Error('Rentability excess reselling not found')
    return this.rentabilitySelfSubsistence.calculatePaybackPerMonth()
  }

  calculateStateSubsidiesTotalReselling(): number {
    if (!this.rentabilityTotalReselling)
      throw new Error('State bounty total reselling not found')
    return this.rentabilityTotalReselling.calculateStateSubsidies()
  }
  async calculateStateSubsidiesExcessReselling(
    totalPower: number,
  ): Promise<number> {
    if (!this.rentabilityExcessReselling) {
      const stateSubsidiesPerKwc = await prisma.stateSubsidies.findFirst({
        where: {
          powerMax: {
            gte: totalPower,
          },
          powerMin: {
            lte: totalPower,
          },
        },
        select: {
          stateSubsidiesExcessReselling: true,
        },
      })
      if (!stateSubsidiesPerKwc) throw new Error('No stateSubsidies found')
      return stateSubsidiesPerKwc.stateSubsidiesExcessReselling * totalPower
    }
    return this.rentabilityExcessReselling.calculateStateSubsidies()
  }

  async calculateStateSubsidiesSelfSubsistence(
    totalPower: number,
  ): Promise<number> {
    if (!this.rentabilitySelfSubsistence) {
      const stateSubsidiesPerKwc = await prisma.stateSubsidies.findFirst({
        where: {
          powerMax: {
            gte: totalPower,
          },
          powerMin: {
            lte: totalPower,
          },
        },
        select: {
          stateSubsidiesSelfSubsistence: true,
        },
      })
      if (!stateSubsidiesPerKwc) throw new Error('No stateSubsidies found')
      return stateSubsidiesPerKwc.stateSubsidiesSelfSubsistence * totalPower
    }
    return this.rentabilitySelfSubsistence.calculateStateSubsidies()
  }
}

const quickQuoteIsValid = (quickQuote: GlobalDR): GlobalDRNoUndefined => {
  if (
    !quickQuote.panelCharacteristics ||
    !quickQuote.inverterCharacteristics ||
    !quickQuote.ACCableCalculator ||
    !quickQuote.complianceCertificateCalculator ||
    !quickQuote.DCCableCalculator ||
    !quickQuote.fuseBoxCalculator ||
    !quickQuote.wasteManagementCalculator ||
    !quickQuote.groundBondCalculator ||
    !quickQuote.designOfficeCalculator ||
    !quickQuote.implementationCalculator ||
    !quickQuote.sitePreparationCalculator ||
    !quickQuote.earthedSocketCalculator ||
    !quickQuote.securityCalculator ||
    !quickQuote.structureCalculator ||
    !quickQuote.route ||
    !quickQuote.rentabilityTotalReselling ||
    !quickQuote.timeSpentOnSite ||
    !quickQuote.timeSpentOnWorkShop ||
    !quickQuote.totalPrice ||
    !quickQuote.minutelyRate
  ) {
    throw new Error('Quick quote not valid')
  }
  return quickQuote as GlobalDRNoUndefined
}
