'use client'
import { BestInverterCombinationSection } from '@/app/users/madeQuickQuotes/sections/BestInverterCombination'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { trpc } from '@/server/client'
import { useTranslations } from 'next-intl'
import { useParams, useSearchParams } from 'next/navigation'

import { ChartsSection } from '@/app/users/madeQuickQuotes/sections/Charts'
import { CustomerSection } from '@/app/users/madeQuickQuotes/sections/Customer'
import { EquipmentSection } from '@/app/users/madeQuickQuotes/sections/Equipment'
import { PanelsPerSurfaceSection } from '@/app/users/madeQuickQuotes/sections/PanelsPerSurface'
import { PricePowerSection } from '@/app/users/madeQuickQuotes/sections/PricePower'
import { RentabilitySection } from '@/app/users/madeQuickQuotes/sections/Rentability'
import { SurfacesSection } from '@/app/users/madeQuickQuotes/sections/Surfaces'
import { PriceDetailsSection } from '../../sections/PriceDetails'

export default function QuickQuotePage() {
  const commonT = useTranslations('common')
  const quickQuoteT = useTranslations('users.quick_quote')
  const { id: quickQuoteId } = useParams()
  const searchParams = useSearchParams()
  const isFrozen = searchParams.get('isFrozen')
  const pricePowerSection = searchParams.get('pricePowerSection')
  const rentabilitySection = searchParams.get('rentabilitySection')
  const chartsSection = searchParams.get('chartsSection')
  const bestInverterCombinationSection = searchParams.get(
    'bestInverterCombinationSection',
  )
  const equipmentSection = searchParams.get('equipmentSection')
  const customerSection = searchParams.get('customerSection')
  const panelsPerSurfaceSection = searchParams.get('panelsPerSurfaceSection')
  const surfacesSection = searchParams.get('surfacesSection')
  const priceDetailsSection = searchParams.get('priceDetailsSection')
  const displayedMonths = JSON.parse(
    searchParams.get('displayedMonths') || '[]',
  )

  let finalPageInformation
  let isLoading
  if (isFrozen === 'false') {
    ;({ data: finalPageInformation, isLoading } =
      trpc.globalDR.getDynamicFinalPageInformation.useQuery({
        quickQuoteId: quickQuoteId as string,
      }))
  } else {
    ;({ data: finalPageInformation, isLoading } =
      trpc.globalDR.getFrozenFinalPageInformation.useQuery({
        quickQuoteId: quickQuoteId as string,
      }))
  }

  if (isLoading) return <SpinnerPage />
  if (!finalPageInformation)
    // Error while fetching
    return (
      <BasicErrorPage
        title={commonT('oops_error')}
        content={quickQuoteT('error_while_fetching')}
        redirect={{ text: commonT('back'), href: '/users/quickQuote' }}
      />
    )
  return (
    <div id="data-ready" className="relative space-y-10">
      {/* this id is used to let puppeteer know that the page is loaded */}
      {pricePowerSection === 'true' && (
        <PricePowerSection
          quickQuoteName={
            finalPageInformation.quickQuoteInformation.quickQuoteName
          }
          openedByDefault={true}
          isEditable={false}
          totalPower={finalPageInformation.calculations.totalPower}
          totalPrice={finalPageInformation.calculations.totalPrice}
        />
      )}
      {priceDetailsSection === 'true' && (
        <PriceDetailsSection
          openedByDefault={true}
          pvArrayPrice={finalPageInformation.calculations.pvArrayPrice}
          cablePrice={finalPageInformation.calculations.cablePrice}
          fuseBoxPrice={finalPageInformation.calculations.fuseBoxPrice}
          inverterPrice={finalPageInformation.calculations.inverterPrice}
          laborPrice={finalPageInformation.calculations.laborPrice}
          otherPrice={finalPageInformation.calculations.otherPrice}
          totalPrice={finalPageInformation.calculations.totalPrice}
        />
      )}
      {rentabilitySection === 'true' && (
        <RentabilitySection
          openedByDefault={true}
          excessReselling={finalPageInformation.calculations.excessReselling}
          totalReselling={finalPageInformation.calculations.totalReselling}
          selfSubsistence={finalPageInformation.calculations.selfSubsistence}
          isConsentGiven={
            finalPageInformation.quickQuoteInformation.isConsentGiven
          }
          showRentabilityRows={{
            excessReselling:
              finalPageInformation.quickQuoteInformation
                .showExcessResellingRentability,
            totalReselling:
              finalPageInformation.quickQuoteInformation
                .showTotalResellingRentability,
            selfSubsistence:
              finalPageInformation.quickQuoteInformation
                .showSelfSubsistenceRentability,
          }}
          isPdfPage={true}
          isIndividualElectricityPriceDefined={
            !!finalPageInformation.customer?.individualElectricityPrice
              .price as false
          }
        />
      )}
      {chartsSection === 'true' && (
        <ChartsSection
          openedByDefault={true}
          consumptionProductionAverage={
            finalPageInformation.charts.consumptionProductionAverage
          }
          batteryLevel={finalPageInformation.charts.batteryLevel?.map(
            (batteryLevel) => ({
              level: batteryLevel.level,
              date: new Date(batteryLevel.date),
            }),
          )}
          batteryCapacityInkWh={
            finalPageInformation.charts.batteryCapacityInkWh
          }
          monthlyTotalConsumptionProduction={
            finalPageInformation.charts.monthlyTotalConsumptionProduction
          }
          displayedMonths={displayedMonths}
          setDisplayedMonths={() => {}}
          {...(finalPageInformation.quickQuoteInformation.isConsentGiven &&
          'proportionProductionConsumed' in finalPageInformation.charts
            ? {
                isPriceDefined: true,
                proportionProductionConsumed:
                  finalPageInformation.charts.proportionProductionConsumed,
                proportionConsumptionProduced:
                  finalPageInformation.charts.proportionConsumptionProduced,
                proportionConsumptionBought:
                  finalPageInformation.charts.proportionConsumptionBought,
                proportionProductionLost:
                  finalPageInformation.charts.proportionProductionLost,
              }
            : {
                isPriceDefined: false,
              })}
        />
      )}
      {equipmentSection === 'true' && (
        <EquipmentSection
          openedByDefault={true}
          isEditable={false}
          battery={finalPageInformation.calculations.battery}
          structureLabel={finalPageInformation.calculations.structureLabel}
          acCableDistance={finalPageInformation.calculations.distanceCableAC}
        />
      )}
      {customerSection === 'true' && (
        <CustomerSection
          openedByDefault={true}
          {...finalPageInformation.customer}
          individualElectricityPrice={
            finalPageInformation.customer?.individualElectricityPrice
          }
          isEditable={false}
          bankLoan={finalPageInformation.calculations.bankLoan}
          isConsentGiven={
            finalPageInformation.quickQuoteInformation.isConsentGiven
          }
        />
      )}

      {surfacesSection === 'true' && (
        <SurfacesSection
          openedByDefault={true}
          surfaces={finalPageInformation.calculations.infoSurfaces}
          imageWithSolarPotential={
            finalPageInformation.quickQuoteInformation.imageWithSolarPotential
          }
        />
      )}
      {panelsPerSurfaceSection === 'true' && (
        <PanelsPerSurfaceSection
          isEditable={false}
          openedByDefault={true}
          panels={finalPageInformation.calculations.panels}
          surfacesCount={finalPageInformation.calculations.surfacesCount}
          isPdfPage={true}
        />
      )}
      {bestInverterCombinationSection === 'true' && (
        <BestInverterCombinationSection
          isEditable={false}
          openedByDefault={true}
          inverters={finalPageInformation.calculations.inverters}
        />
      )}
    </div>
  )
}
