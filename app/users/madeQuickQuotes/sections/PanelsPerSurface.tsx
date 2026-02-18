import CollapsibleCard from '@/components/collapsible-card'
import { EditButton } from '@/components/custom-components/forms/EditButton'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormSelect } from '@/components/custom-components/forms/form-select'
import { FormSwitch } from '@/components/custom-components/forms/form-switch'
import { DataTable } from '@/components/custom-components/tables/data-table'
import { generateSolarPanelFinalPageColumns } from '@/components/custom-components/tables/solarPanels/final-page-columns'
import { generateSolarPanelFinalPagePdfColumns } from '@/components/custom-components/tables/solarPanels/final-page-columnsPdf'
import { CardContent } from '@/components/ui/card'
import { FormField } from '@/components/ui/form'
import { FinalPageCalculationResults, WantedCoefficients } from '@/objects/type'
import clsx from 'clsx'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { CoefsSubSection } from './Equipment'
import { TernarySliderCredenza } from './TernarySliderCredenza'

export type PanelsPerSurfaceSectionBaseProps = {
  surfacesCount: number
  panels: FinalPageCalculationResults['panels']
  openedByDefault: boolean
  isPdfPage: boolean
}
export type PanelsPerSurfaceSectionProps =
  | (PanelsPerSurfaceSectionBaseProps & {
      isEditable: true
      isEditMode: boolean
      setSectionEditMode: (isEditMode: boolean) => void
      panelChoiceDefaultValues: {
        automaticChoice: boolean
        panelId: string
        characteristicsPerSurface: {
          orientation: 'LANDSCAPE' | 'PORTRAIT'
          count: number
        }[]
        defaultCoefs: WantedCoefficients
      }
    })
  | (PanelsPerSurfaceSectionBaseProps & { isEditable: false })

export function PanelsPerSurfaceSection({
  surfacesCount,
  panels,
  openedByDefault,
  isPdfPage,
  ...props
}: PanelsPerSurfaceSectionProps) {
  const solarPanelsT = useTranslations('users.data_base.solar_panels')
  const quickQuoteT = useTranslations('users.quick_quote')
  const commonT = useTranslations('common')
  const ternarySliderRef = useRef<null | {
    getCoefficients: () => WantedCoefficients
  }>(null)
  const form = useFormContext()

  const watchedChosenPanel = form
    ? useWatch({
        control: form.control,
        name: 'chosenPanel',
      })
    : undefined

  const safeChosenPanelFormValues = {
    automaticChoice:
      watchedChosenPanel?.automaticChoice ??
      (props.isEditable
        ? props.panelChoiceDefaultValues.automaticChoice
        : false),
    panelId:
      watchedChosenPanel?.panelId ??
      (props.isEditable ? props.panelChoiceDefaultValues.panelId : ''),
    characteristicsPerSurface:
      watchedChosenPanel?.characteristicsPerSurface ??
      (props.isEditable
        ? props.panelChoiceDefaultValues.characteristicsPerSurface
        : []),
    wantedCoefficients: {
      power:
        watchedChosenPanel?.wantedCoefficients?.power ??
        (props.isEditable
          ? props.panelChoiceDefaultValues.defaultCoefs.power
          : 0),
      savingMoney:
        watchedChosenPanel?.wantedCoefficients?.savingMoney ??
        (props.isEditable
          ? props.panelChoiceDefaultValues.defaultCoefs.savingMoney
          : 0),
      quality:
        watchedChosenPanel?.wantedCoefficients?.quality ??
        (props.isEditable
          ? props.panelChoiceDefaultValues.defaultCoefs.quality
          : 0),
    },
  }

  let solarPanelsColumns = isPdfPage
    ? generateSolarPanelFinalPagePdfColumns(solarPanelsT, commonT)
    : generateSolarPanelFinalPageColumns(solarPanelsT, commonT)
  return (
    <CollapsibleCard
      cardTitle={quickQuoteT('panels')}
      openedByDefault={openedByDefault}
      className="border-foreground/50"
      isEditable={props.isEditable}
      isEditMode={props.isEditable ? props.isEditMode : false}
      editableButton={
        props.isEditable ? (
          <EditButton
            isEditMode={props.isEditMode}
            setSectionEditMode={props.setSectionEditMode}
            isEdited={
              props.panelChoiceDefaultValues.automaticChoice !==
                safeChosenPanelFormValues.automaticChoice ||
              props.panelChoiceDefaultValues.defaultCoefs.power !==
                safeChosenPanelFormValues.wantedCoefficients.power ||
              props.panelChoiceDefaultValues.defaultCoefs.savingMoney !==
                safeChosenPanelFormValues.wantedCoefficients.savingMoney ||
              props.panelChoiceDefaultValues.defaultCoefs.quality !==
                safeChosenPanelFormValues.wantedCoefficients.quality ||
              props.panelChoiceDefaultValues.panelId !==
                safeChosenPanelFormValues.panelId ||
              props.panelChoiceDefaultValues.characteristicsPerSurface.some(
                (characteristics, index) =>
                  characteristics.orientation !==
                    safeChosenPanelFormValues.characteristicsPerSurface[index]
                      .orientation ||
                  characteristics.count !==
                    safeChosenPanelFormValues.characteristicsPerSurface[index]
                      .count,
              )
            }
          />
        ) : undefined
      }
    >
      <CardContent className="grid grid-cols-1 gap-4 pt-6">
        {props.isEditable && (
          <ModifyPanelSubSection
            ternarySliderRef={ternarySliderRef}
            isEditMode={props.isEditMode}
            defaultValues={{
              automaticChoice: props.panelChoiceDefaultValues.automaticChoice,
              panelId: props.panelChoiceDefaultValues.panelId,
              characteristicsPerSurface:
                props.panelChoiceDefaultValues.characteristicsPerSurface,
              defaultCoefs: props.panelChoiceDefaultValues.defaultCoefs,
            }}
            panelOptions={panels.map(
              ({
                label,
                model,
                totalCount: totalNumber,
                id,
                characteristicsPerSurface,
              }) => ({
                label: label + ' - ' + model,
                value: id,
                count: totalNumber,
                characteristicsPerSurface: characteristicsPerSurface.map(
                  (characteristics) => ({
                    count: characteristics.panelCountOnSurface,
                    orientation: characteristics.layout as
                      | 'LANDSCAPE'
                      | 'PORTRAIT',
                  }),
                ),
              }),
            )}
          />
        )}
        {Array.from({
          length: surfacesCount as number,
        }).map((_, surfaceIndex) => {
          return (
            <CollapsibleCard
              cardTitle={quickQuoteT('surface') + ' ' + (surfaceIndex + 1)}
              openedByDefault={false}
              isEditable={false}
              key={surfaceIndex}
              className="avoid-break border-2"
            >
              <div className="m-6">
                <DataTable
                  columns={solarPanelsColumns}
                  data={panels.map(
                    ({
                      characteristicsPerSurface,
                      model,
                      label,
                      isChosen,
                    }) => ({
                      ...characteristicsPerSurface[surfaceIndex],
                      model,
                      label,
                      isChosen,
                    }),
                  )}
                  noResultMessage={solarPanelsT('no_panel_found')}
                  commonT={commonT}
                  fixedFirstColumn
                />
              </div>
            </CollapsibleCard>
          )
        })}
      </CardContent>
    </CollapsibleCard>
  )
}

type ModifyPanelSubSectionProps = {
  ternarySliderRef: React.MutableRefObject<null | {
    getCoefficients: () => WantedCoefficients
  }>
  isEditMode: boolean
  panelOptions: {
    label: string
    value: string
    characteristicsPerSurface: {
      orientation: 'LANDSCAPE' | 'PORTRAIT'
      count: number
    }[]
  }[]
  defaultValues: {
    automaticChoice: boolean
    panelId: string
    characteristicsPerSurface: {
      orientation: 'LANDSCAPE' | 'PORTRAIT'
      count: number
    }[]
    defaultCoefs: WantedCoefficients
  }
}
const ModifyPanelSubSection = ({
  ternarySliderRef,
  isEditMode,
  defaultValues,
  panelOptions,
}: ModifyPanelSubSectionProps) => {
  const quickQuoteT = useTranslations('users.quick_quote')
  const form = useFormContext()
  const currentCoefs = useWatch({
    control: form.control,
    name: 'chosenPanel.wantedCoefficients',
  })
  const [isTernarySliderCredenzaOpen, setIsTernarySliderCredenzaOpen] =
    useState(false)
  const isAutomaticChoice = form.watch('chosenPanel.automaticChoice')
  const selectedPanel = panelOptions.find(
    // chosenPanel.panelId is filled by the page, receiving the information from the backend
    (panel) => panel.value === form.watch('chosenPanel.panelId'),
  )!
  return (
    <div className="flex flex-col items-center">
      {isEditMode && (
        <FormField
          control={form.control}
          name="chosenPanel.automaticChoice"
          render={({ field }) => (
            <FormSwitch
              className={clsx(
                'w-full items-center justify-center gap-4 rounded p-6 md:w-3/4',
                field.value === defaultValues.automaticChoice
                  ? 'border border-changed-not'
                  : 'border-2 border-changed',
              )}
              labelClassName="text-lg font-semibold"
              switchClassName="!m-0"
              field={field}
              secondaryLabel={quickQuoteT('panel_automatic_choice')}
              label={quickQuoteT('panel_manual_choice')}
            />
          )}
        />
      )}
      {isEditMode && !isAutomaticChoice && (
        <div className="mt-4 flex w-full flex-col items-center justify-center gap-4">
          <FormField
            control={form.control}
            name="chosenPanel.panelId"
            render={({ field }) => (
              <FormSelect
                options={panelOptions.map(({ label, value }) => ({
                  label,
                  value,
                }))}
                className={clsx(
                  'w-full space-y-0 md:flex md:w-3/4 md:gap-4',
                  'rounded p-6',
                  field.value === defaultValues.panelId
                    ? 'border border-changed-not'
                    : 'border-2 border-changed',
                )}
                labelClassName="flex md:justify-center items-center "
                onValueChange={(value) => {
                  const selectedPanel = panelOptions.find(
                    (panel) => panel.value === value,
                  )
                  if (!selectedPanel) return
                  selectedPanel.characteristicsPerSurface.forEach(
                    (_, index) => {
                      form.setValue(
                        `chosenPanel.characteristicsPerSurface.${index}.orientation`,
                        selectedPanel.characteristicsPerSurface[index]
                          .orientation,
                      )
                      form.setValue(
                        `chosenPanel.characteristicsPerSurface.${index}.count`,
                        selectedPanel.characteristicsPerSurface[index].count,
                      )
                    },
                  )
                }}
                field={field}
                label={quickQuoteT('model')}
              />
            )}
          />

          {selectedPanel.characteristicsPerSurface.map((_, index) => {
            return (
              <FormField
                control={form.control}
                name={`chosenPanel.characteristicsPerSurface.${index}.count`}
                key={`${index}-count`}
                render={({ field }) => (
                  <FormInput
                    type="number"
                    labelClassName="flex md:justify-center items-center md:text-nowrap"
                    className={clsx(
                      'w-full space-y-0 md:flex md:w-3/4 md:gap-4',
                      'rounded p-6',
                      field.value ===
                        defaultValues.characteristicsPerSurface[index].count
                        ? 'border border-changed-not'
                        : 'border-2 border-changed',
                    )}
                    placeholder="5"
                    field={field}
                    label={quickQuoteT('count_on_surface', {
                      number: index + 1,
                    })}
                  />
                )}
              />
            )
          })}
          {selectedPanel.characteristicsPerSurface.map((_, index) => {
            return (
              <FormField
                control={form.control}
                key={`${index}-orientation`}
                name={`chosenPanel.characteristicsPerSurface.${index}.orientation`}
                render={({ field }) => (
                  <FormSelect
                    options={[
                      {
                        label: quickQuoteT('landscape'),
                        value: 'LANDSCAPE',
                      },
                      {
                        label: quickQuoteT('portrait'),
                        value: 'PORTRAIT',
                      },
                    ]}
                    labelClassName="flex md:justify-center items-center md:text-nowrap"
                    className={clsx(
                      'w-full space-y-0 md:flex md:w-3/4 md:gap-4',
                      'rounded p-6',
                      field.value ===
                        defaultValues.characteristicsPerSurface[index]
                          .orientation
                        ? 'border border-changed-not'
                        : 'border-2 border-changed',
                    )}
                    field={field}
                    label={quickQuoteT('orientation_on_surface', {
                      number: index + 1,
                    })}
                  />
                )}
              />
            )
          })}
        </div>
      )}

      {isEditMode && isAutomaticChoice && (
        <div
          className={clsx(
            'mt-4 w-full rounded p-6 md:flex md:w-3/4',
            'flex flex-col items-center justify-start',
            currentCoefs.power === defaultValues.defaultCoefs.power &&
              currentCoefs.savingMoney ===
                defaultValues.defaultCoefs.savingMoney &&
              currentCoefs.quality === defaultValues.defaultCoefs.quality
              ? 'border border-changed-not'
              : 'border-2 border-changed',
          )}
        >
          <CoefsSubSection
            coefs={currentCoefs}
            titleKey="coefs_used_to_choose_panels"
            className="mt-4 !border-0"
            titleClassName="!text-base !font-normal"
          />
          <TernarySliderCredenza
            isOpen={isTernarySliderCredenzaOpen}
            onOpenChange={setIsTernarySliderCredenzaOpen}
            currentCoefs={currentCoefs}
            ternarySliderRef={ternarySliderRef}
            onSubmit={() => {
              form.setValue(
                'chosenPanel.wantedCoefficients',
                ternarySliderRef.current?.getCoefficients() ||
                  defaultValues.defaultCoefs,
              )
              setIsTernarySliderCredenzaOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}
