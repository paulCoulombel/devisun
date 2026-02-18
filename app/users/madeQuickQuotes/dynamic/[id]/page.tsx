'use client'
import BasicErrorPage from '@/components/custom-components/special-pages/basic-error-page'
import SpinnerPage from '@/components/custom-components/special-pages/spinner-page'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { Toaster } from '@/components/ui/sonner'
import { IndividualElectricityPrice, Month } from '@/objects/type'
import { trpc } from '@/server/client'
import { FlattenField } from '@/type-helpers'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { BestInverterCombinationSection } from '../../sections/BestInverterCombination'
import { ChartsSection } from '../../sections/Charts'
import { CustomerSection } from '../../sections/Customer'
import { EquipmentSection } from '../../sections/Equipment'
import { PanelsPerSurfaceSection } from '../../sections/PanelsPerSurface'
import { PriceDetailsSection } from '../../sections/PriceDetails'
import { PricePowerSection } from '../../sections/PricePower'
import { RentabilitySection } from '../../sections/Rentability'
import { SurfacesSection } from '../../sections/Surfaces'

const generateEditQuickQuoteFormSchema = (
  commonT: ReturnType<typeof useTranslations>,
) =>
  z.object({
    chosenInverter: z.discriminatedUnion(`automaticChoice`, [
      z.object({
        automaticChoice: z.literal(false),
        invertersCombination: z.array(
          z.object({
            inverterId: z.string().uuid(),
            count: z.coerce
              .number()
              .gt(0, { message: commonT('must_be_greater', { limit: 0 }) }),
          }),
        ),
        wantedCoefficients: z.object({
          savingMoney: z.number().min(0).max(1),
          quality: z.number().min(0).max(1),
        }),
      }),
      z.object({
        automaticChoice: z.literal(true),
        wantedCoefficients: z.object({
          savingMoney: z.number().min(0).max(1),
          quality: z.number().min(0).max(1),
        }),
      }),
    ]),
    chosenPanel: z.discriminatedUnion(`automaticChoice`, [
      z.object({
        automaticChoice: z.literal(false),
        panelId: z.string().uuid(),
        characteristicsPerSurface: z.array(
          z.object({
            orientation: z.enum(['LANDSCAPE', 'PORTRAIT']),
            count: z.coerce.number().gte(1, {
              message: commonT('must_be_greater', { limit: 1 }),
            }),
          }),
        ),
        wantedCoefficients: z.object({
          savingMoney: z.number().min(0).max(1),
          quality: z.number().min(0).max(1),
          power: z.number().min(0).max(1),
        }),
      }),
      z.object({
        automaticChoice: z.literal(true),
        wantedCoefficients: z.object({
          savingMoney: z.number().min(0).max(1),
          quality: z.number().min(0).max(1),
          power: z.number().min(0).max(1),
        }),
      }),
    ]),
    priceLimit: z.coerce
      .number()
      // If we don't put the e of gte, it will throw an error before applying the transform function
      .gte(0, { message: commonT('must_be_greater', { limit: 0 }) })
      .optional()
      .transform((val) => (val === 0 ? undefined : val)),
    powerLimit: z.coerce
      .number()
      .gte(0, { message: commonT('must_be_greater', { limit: 0 }) })
      .optional()
      .transform((val) => (val === 0 ? undefined : val)),
    acCableDistance: z.coerce.number().gte(0, {
      message: commonT('must_be_greater', { limit: 0 }),
    }),
    structureId: z.string().uuid(),
    battery: z.object({
      capacityInkWh: z.coerce
        .number({ message: commonT('mandatory_field') })
        .gte(0, { message: commonT('must_be_greater', { limit: 0 }) }),
      price: z.coerce
        .number({ message: commonT('mandatory_field') })
        .gte(0, { message: commonT('must_be_greater', { limit: 0 }) }),
      type: z.enum(['chemicalBattery', 'virtualBattery']),
    }),
    bankLoan: z
      .object({
        amount: z.coerce
          .number({ message: commonT('mandatory_field') })
          .gt(0, { message: commonT('must_be_greater', { limit: 0 }) }),
        rate: z.coerce
          .number({ message: commonT('mandatory_field') })
          .gte(0, { message: commonT('must_be_greater', { limit: 0 }) }),
        duration: z.coerce
          .number({ message: commonT('mandatory_field') })
          .gt(0, { message: commonT('must_be_greater', { limit: 0 }) }),
      })
      .optional(),
    showSelfSubsistenceRentability: z.boolean(),
    showExcessResellingRentability: z.boolean(),
    showTotalResellingRentability: z.boolean(),
    individualElectricityPrice: z
      .discriminatedUnion('contractType', [
        z.object({
          contractType: z.literal('NoDifferentiation'),
          price: z.coerce
            .number({
              message: commonT('mandatory_field'),
            })
            .gt(0, {
              message: commonT('must_be_greater', { limit: 0 }),
            }),
        }),
        z.object({
          contractType: z.literal('OffPeaks'),
          price: z.object({
            HP: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HC: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
          }),
          offPeakSlots: z.array(
            z.object({
              start: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
              end: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            }),
          ),
        }),
        z.object({
          contractType: z.literal('OffPeaks2Seasons'),
          price: z.object({
            HPB: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HCB: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HPH: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            HCH: z.coerce
              .number({
                message: commonT('mandatory_field'),
              })
              .gt(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
          }),
          offPeakSlots: z.array(
            z.object({
              start: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
              end: z.coerce.number().min(0, {
                message: commonT('must_be_greater', { limit: 0 }),
              }),
            }),
          ),
        }),
      ])
      .optional(),
  })

export default function QuickQuotePage() {
  const commonT = useTranslations('common')
  const quickQuoteT = useTranslations('users.quick_quote')
  const { id: quickQuoteId } = useParams()

  const [isRefetching, setIsRefetching] = useState(false)

  const {
    data: finalPageInformation,
    isLoading,
    refetch,
  } = trpc.globalDR.getDynamicFinalPageInformation.useQuery({
    quickQuoteId: quickQuoteId as string,
  })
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

  const editQuickQuoteFormSchema = generateEditQuickQuoteFormSchema(commonT)
  const form = useForm<z.infer<typeof editQuickQuoteFormSchema>>({
    resolver: zodResolver(editQuickQuoteFormSchema),
    defaultValues: {},
  })
  const chosenPanelData = finalPageInformation?.calculations.panels.find(
    ({ isChosen }) => isChosen,
  )
  /** These default values for the edit form are filled once the quick_quote information has been retrieved*/
  const realDefaultValues: FlattenField<
    z.infer<typeof editQuickQuoteFormSchema>,
    'chosenPanel' | 'chosenInverter',
    'automaticChoice'
  > = {
    chosenPanel: {
      automaticChoice:
        finalPageInformation?.calculations.chosenPanel.automaticChoice ?? true,
      wantedCoefficients: finalPageInformation?.calculations.chosenPanel
        .wantedCoefficients ?? {
        savingMoney: 0.33,
        power: 0.33,
        quality: 0.33,
      },
      panelId: chosenPanelData?.id ?? '',
      characteristicsPerSurface: Array.from({
        length: finalPageInformation?.calculations.surfacesCount ?? 1,
      }).map((_, index) => ({
        orientation:
          (chosenPanelData?.characteristicsPerSurface[index].layout as
            | 'PORTRAIT'
            | 'LANDSCAPE') ?? 'LANDSCAPE',
        count:
          chosenPanelData?.characteristicsPerSurface[index]
            .panelCountOnSurface ?? 1,
      })),
    },
    chosenInverter: {
      automaticChoice:
        finalPageInformation?.calculations.chosenInverter.automaticChoice ??
        true,
      wantedCoefficients: finalPageInformation?.calculations.chosenInverter
        .wantedCoefficients ?? {
        savingMoney: 0.5,
        quality: 0.5,
      },
      invertersCombination:
        finalPageInformation?.calculations.chosenInverter.automaticChoice ===
        false // We have to put the === false check because it can be undefined
          ? finalPageInformation?.calculations.chosenInverter
              .invertersCombination
          : [],
    },
    priceLimit:
      finalPageInformation?.calculations?.priceLimit ??
      ('' as unknown as undefined),
    powerLimit:
      finalPageInformation?.calculations?.powerLimit ??
      ('' as unknown as undefined),
    battery: {
      capacityInkWh:
        !finalPageInformation?.calculations?.battery.capacityInkWh ||
        finalPageInformation?.calculations?.battery.capacityInkWh === 0
          ? ('' as unknown as number)
          : finalPageInformation?.calculations?.battery.capacityInkWh,
      price:
        !finalPageInformation?.calculations?.battery.price ||
        finalPageInformation?.calculations?.battery.price === 0
          ? ('' as unknown as number)
          : finalPageInformation?.calculations?.battery.price,
      type: finalPageInformation?.calculations?.battery.isVirtual
        ? 'virtualBattery'
        : 'chemicalBattery',
    },
    acCableDistance: finalPageInformation?.calculations?.distanceCableAC ?? 0,
    structureId: finalPageInformation?.quickQuoteInformation?.structureId || '',
    bankLoan: finalPageInformation?.calculations?.bankLoan,
    showSelfSubsistenceRentability:
      finalPageInformation?.quickQuoteInformation
        ?.showSelfSubsistenceRentability === undefined
        ? true
        : finalPageInformation?.quickQuoteInformation
            ?.showSelfSubsistenceRentability,
    showExcessResellingRentability:
      finalPageInformation?.quickQuoteInformation
        ?.showExcessResellingRentability === undefined
        ? true
        : finalPageInformation?.quickQuoteInformation
            ?.showExcessResellingRentability,
    showTotalResellingRentability:
      finalPageInformation?.quickQuoteInformation
        ?.showTotalResellingRentability === undefined
        ? true
        : finalPageInformation?.quickQuoteInformation
            ?.showTotalResellingRentability,
    individualElectricityPrice: !finalPageInformation?.customer
      ?.individualElectricityPrice
      ? undefined
      : (finalPageInformation?.customer?.individualElectricityPrice as
          | IndividualElectricityPrice
          | undefined),
  }
  useEffect(() => {
    // This sets the defaults values of the form when received
    form.reset(realDefaultValues)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalPageInformation])

  const [sectionsEditModes, setSectionsEditModes] = useState({
    pricePower: false,
    chosenEquipment: false,
    customer: false,
    panelsPerSurface: false,
    invertersCombination: false,
  })

  const { mutateAsync: editQuickQuote, isPending } =
    trpc.globalDR.editQuickQuote.useMutation()

  const isEditMode = Object.values(sectionsEditModes).reduce(
    (acc, sectionEditMode) => acc || sectionEditMode,
    false,
  )
  const handleEditSubmit = async (
    formData: z.infer<typeof editQuickQuoteFormSchema>,
  ) => {
    // TODO : Handle the change of panel (using formData.chosenPanel)
    /** This procedure will only look for non frozen quick quotes, so if sending a frozen quickQuoteId, it will return a 404 error. */
    await editQuickQuote({
      ...formData,
      quickQuoteId: quickQuoteId as string,
      battery: {
        capacityInkWh: formData.battery.capacityInkWh,
        isVirtual: formData.battery.type === 'virtualBattery',
        price: formData.battery.price,
      },
    })
    setSectionsEditModes({
      panelsPerSurface: false,
      pricePower: false,
      chosenEquipment: false,
      customer: false,
      invertersCombination: false,
    })
    setIsRefetching(true)
    await refetch()
    setIsRefetching(false)
  }

  if (isLoading || isPending || isRefetching) return <SpinnerPage />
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
            isFrozen: false,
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
        className="fixed right-1/2 top-2 z-50 translate-x-1/2 border-primary p-2 sm:right-16 sm:translate-x-0"
        type="button"
        variant={'outline'}
      >
        {quickQuoteT('download_pdf')}
      </Button>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleEditSubmit)}
          className="relative space-y-10"
        >
          <PricePowerSection
            quickQuoteName={
              finalPageInformation.quickQuoteInformation.quickQuoteName
            }
            openedByDefault={true}
            isEditable={true}
            totalPower={finalPageInformation.calculations.totalPower}
            totalPrice={finalPageInformation.calculations.totalPrice}
            isEditMode={sectionsEditModes.pricePower}
            setSectionEditMode={(isActive: boolean) => {
              const newSectionEditModes = { ...sectionsEditModes }
              newSectionEditModes.pricePower = isActive
              setSectionsEditModes(newSectionEditModes)
            }}
            defaultValues={{
              priceLimit: realDefaultValues.priceLimit
                ? realDefaultValues.priceLimit.toString()
                : '',
              powerLimit: realDefaultValues.powerLimit
                ? realDefaultValues.powerLimit.toString()
                : '',
            }}
          />
          <RentabilitySection
            openedByDefault={true}
            excessReselling={finalPageInformation.calculations.excessReselling}
            selfSubsistence={finalPageInformation.calculations.selfSubsistence}
            totalReselling={finalPageInformation.calculations.totalReselling}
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
            isIndividualElectricityPriceDefined={
              !!finalPageInformation.customer?.individualElectricityPrice
                .price as false
            }
            isPdfPage={false}
          />
          <ChartsSection
            openedByDefault={false}
            consumptionProductionAverage={
              finalPageInformation.charts.consumptionProductionAverage
            }
            batteryLevel={finalPageInformation.charts.batteryLevel?.map(
              ({ date, level }) => ({
                date: new Date(date),
                level,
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
            finalPageInformation.charts.isIndividualPriceDefined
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
            isEditable={true}
            structureList={finalPageInformation.structureList}
            structureLabel={finalPageInformation.calculations.structureLabel}
            defaultStructureId={realDefaultValues.structureId}
            battery={finalPageInformation.calculations.battery}
            acCableDistance={finalPageInformation.calculations.distanceCableAC}
            isEditMode={sectionsEditModes.chosenEquipment}
            setSectionEditMode={(isActive: boolean) => {
              const newSectionEditModes = { ...sectionsEditModes }
              newSectionEditModes.chosenEquipment = isActive
              setSectionsEditModes(newSectionEditModes)
            }}
          />
          <CustomerSection
            openedByDefault={false}
            {...finalPageInformation.customer}
            individualElectricityPrice={
              finalPageInformation.customer?.individualElectricityPrice
            }
            bankLoan={realDefaultValues.bankLoan}
            isEditable={true}
            isEditMode={sectionsEditModes.customer}
            setSectionEditMode={(isActive: boolean) => {
              const newSectionEditModes = { ...sectionsEditModes }
              newSectionEditModes.customer = isActive
              setSectionsEditModes(newSectionEditModes)
            }}
            isConsentGiven={
              finalPageInformation.quickQuoteInformation.isConsentGiven
            }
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
            panelChoiceDefaultValues={{
              automaticChoice: realDefaultValues.chosenPanel.automaticChoice,
              characteristicsPerSurface:
                realDefaultValues.chosenPanel.characteristicsPerSurface,
              panelId: realDefaultValues.chosenPanel.panelId,
              defaultCoefs: realDefaultValues.chosenPanel.wantedCoefficients,
            }}
            isEditable={true}
            isEditMode={sectionsEditModes.panelsPerSurface}
            setSectionEditMode={(isActive: boolean) => {
              setSectionsEditModes({
                ...sectionsEditModes,
                panelsPerSurface: isActive,
              })
            }}
            openedByDefault={false}
            panels={finalPageInformation.calculations.panels}
            surfacesCount={finalPageInformation.calculations.surfacesCount}
            isPdfPage={false}
          />
          <BestInverterCombinationSection
            isEditable={true}
            isEditMode={sectionsEditModes.invertersCombination}
            setSectionEditMode={(isActive: boolean) => {
              setSectionsEditModes({
                ...sectionsEditModes,
                invertersCombination: isActive,
              })
            }}
            inverterOptions={finalPageInformation.inverterList.map(
              ({ id, label, model }) => ({
                value: id,
                label: `${label} - ${model}`,
              }),
            )}
            inverterChoiceDefaultValues={{
              automaticChoice: realDefaultValues.chosenInverter.automaticChoice,
              invertersCombination:
                realDefaultValues.chosenInverter.invertersCombination,
              defaultCoefs: realDefaultValues.chosenInverter.wantedCoefficients,
            }}
            openedByDefault={false}
            inverters={finalPageInformation.calculations.inverters}
          />
          {isEditMode && (
            <SubmitBar
              onCancel={() => {
                setSectionsEditModes({
                  panelsPerSurface: false,
                  pricePower: false,
                  chosenEquipment: false,
                  customer: false,
                  invertersCombination: false,
                })
                form.reset(realDefaultValues)
              }}
            />
          )}
        </form>
      </Form>
      <Toaster richColors />
    </>
  )
}

export type SubmitBarProps = {
  onCancel: () => void
}
function SubmitBar({ onCancel }: SubmitBarProps) {
  const commonT = useTranslations('common')
  return (
    <div className="sticky inset-x-0 bottom-2 flex justify-center">
      <div className="flex items-center justify-center gap-4 rounded-full border border-primary-foreground bg-[#dcdcd8] px-6 py-2 dark:border-primary dark:bg-[#232222] md:px-14">
        <Button
          className="w-32"
          type="button"
          variant={'outline'}
          onClick={onCancel}
        >
          {commonT('cancel')}
        </Button>
        <Button className="w-32" type="submit" variant={'default'}>
          {commonT('save')}
        </Button>
      </div>
    </div>
  )
}
