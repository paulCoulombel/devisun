'use client'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { Month } from '@/objects/type'
import { trpc } from '@/server/client'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { BestInverterCombinationSection } from '../../sections/BestInverterCombination'
import { ChartsSection } from '../../sections/Charts'
import { CustomerSection } from '../../sections/Customer'
import { EquipmentSection } from '../../sections/Equipment'
import { PanelsPerSurfaceSection } from '../../sections/PanelsPerSurface'
import { PriceDetailsSection } from '../../sections/PriceDetails'
import { PricePowerSection } from '../../sections/PricePower'
import { RentabilitySection } from '../../sections/Rentability'
import { SurfacesSection } from '../../sections/Surfaces'

export default function QuickQuotePage() {
  const commonT = useTranslations('common')
  const quickQuoteT = useTranslations('users.quick_quote')
  const { id: quickQuoteId } = useParams()
  const downloadPdfMutation = trpc.pdf.createFinalPagePdf.useMutation({
    onMutate: () => {
      toast.loading(quickQuoteT('generating_pdf'), {
        id: 'pdf-generation',
      })
    },
    onError: (error) => {
      console.error('Error generating PDF:', error)
      toast.error(quickQuoteT('error_generating_pdf'), { id: 'pdf-generation' })
    },
    onSuccess: (pdfBuffer) => {
      const byteCharacters = atob(pdfBuffer.pdfBase64)
      const byteNumbers = Array.from(byteCharacters, (c) => c.charCodeAt(0))
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: 'application/pdf' })

      // download the file
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${finalPageInformation?.quickQuoteInformation.quickQuoteName}.pdf`
      link.click()
      URL.revokeObjectURL(url)

      toast.success(quickQuoteT('pdf_generated_successfully'), {
        id: 'pdf-generation',
      })
    },
  })

  const [displayedMonths, setDisplayedMonths] = useState<Month[]>([])

  const { data: finalPageInformation, isLoading } =
    trpc.globalDR.getFrozenFinalPageInformation.useQuery({
      quickQuoteId: quickQuoteId as string,
    })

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
    <>
      <Button
        disabled={downloadPdfMutation.isPending}
        onClick={() =>
          downloadPdfMutation.mutate({
            quickQuoteId: quickQuoteId as string,
            isFrozen: true,
            displayedMonths,
            bestInverterCombinationSection: true,
            chartsSection: true,
            customerSection: true,
            equipmentSection: true,
            panelsPerSurfaceSection: true,
            pricePowerSection: true,
            rentabilitySection: true,
            surfacesSection: true,
            priceDetailsSection: true,
          })
        }
        className="left-30 color- fixed top-2 z-50 border-primary p-2"
        type="button"
        variant={'outline'}
      >
        {quickQuoteT('download_pdf')}
      </Button>
      <div className="relative space-y-10">
        <PricePowerSection
          quickQuoteName={
            finalPageInformation.quickQuoteInformation.quickQuoteName
          }
          openedByDefault={true}
          isEditable={false}
          totalPower={finalPageInformation.calculations.totalPower}
          totalPrice={finalPageInformation.calculations.totalPrice}
        />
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
          isPdfPage={false}
          isIndividualElectricityPriceDefined={
            !!finalPageInformation.customer?.individualElectricityPrice
              .price as false
          }
        />
        <ChartsSection
          openedByDefault={false}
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
          setDisplayedMonths={setDisplayedMonths}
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
        <EquipmentSection
          openedByDefault={false}
          isEditable={false}
          battery={finalPageInformation.calculations.battery}
          structureLabel={finalPageInformation.calculations.structureLabel}
          acCableDistance={finalPageInformation.calculations.distanceCableAC}
        />
        <CustomerSection
          isConsentGiven={
            finalPageInformation.quickQuoteInformation.isConsentGiven
          }
          openedByDefault={false}
          {...finalPageInformation.customer}
          individualElectricityPrice={
            finalPageInformation.customer?.individualElectricityPrice
          }
          isEditable={false}
          bankLoan={finalPageInformation.calculations.bankLoan}
        />
        <PriceDetailsSection
          openedByDefault={false}
          pvArrayPrice={finalPageInformation.calculations.pvArrayPrice}
          cablePrice={finalPageInformation.calculations.cablePrice}
          fuseBoxPrice={finalPageInformation.calculations.fuseBoxPrice}
          inverterPrice={finalPageInformation.calculations.inverterPrice}
          laborPrice={finalPageInformation.calculations.laborPrice}
          otherPrice={finalPageInformation.calculations.otherPrice}
          totalPrice={finalPageInformation.calculations.totalPrice}
        />
        <SurfacesSection
          openedByDefault={false}
          surfaces={finalPageInformation.calculations.infoSurfaces}
          imageWithSolarPotential={
            finalPageInformation.quickQuoteInformation.imageWithSolarPotential
          }
        />
        <PanelsPerSurfaceSection
          isEditable={false}
          openedByDefault={false}
          panels={finalPageInformation.calculations.panels}
          surfacesCount={finalPageInformation.calculations.surfacesCount}
          isPdfPage={false}
        />
        <BestInverterCombinationSection
          isEditable={false}
          openedByDefault={false}
          inverters={finalPageInformation.calculations.inverters}
        />
        <Toaster richColors />
      </div>
    </>
  )
}
