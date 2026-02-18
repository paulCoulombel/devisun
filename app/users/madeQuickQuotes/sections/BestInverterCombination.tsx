import CollapsibleCard from '@/components/collapsible-card'
import { EditButton } from '@/components/custom-components/forms/EditButton'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormSelect } from '@/components/custom-components/forms/form-select'
import { FormSwitch } from '@/components/custom-components/forms/form-switch'
import { DataTable } from '@/components/custom-components/tables/data-table'
import { generateFinalPageInverterColumns } from '@/components/custom-components/tables/inverters/final-page-columns'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { FormField } from '@/components/ui/form'
import { Slider } from '@/components/ui/slider'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { customRoundFloat } from '@/lib/utils/formatters'
import { InverterDataDisplay } from '@/objects/type'
import clsx from 'clsx'
import { BadgeCheck, BadgeDollarSign, TrashIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form'

export type BestInverterCombinationSectionBaseProps = {
  inverters: InverterDataDisplay[]
  openedByDefault: boolean
}
export type BestInverterCombinationSectionProps =
  | (BestInverterCombinationSectionBaseProps & {
      isEditable: false
    })
  | (BestInverterCombinationSectionBaseProps & {
      isEditable: true
      isEditMode: boolean
      setSectionEditMode: (editMode: boolean) => void
      inverterChoiceDefaultValues: {
        automaticChoice: boolean
        defaultCoefs: { quality: number; savingMoney: number }
        invertersCombination: { inverterId: string; count: number }[]
      }
      inverterOptions: { label: string; value: string }[]
    })

export function BestInverterCombinationSection({
  inverters,
  openedByDefault,
  ...props
}: BestInverterCombinationSectionProps) {
  const invertersT = useTranslations('users.data_base.inverters')
  const commonT = useTranslations('common')
  const invertersColumns = generateFinalPageInverterColumns(
    invertersT,
    commonT,
    inverters,
  )

  const form = useFormContext()
  const watchedChosenInverter = form
    ? useWatch({
        control: form.control,
        name: 'chosenInverter',
      })
    : undefined

  const safeChosenInverterFormValues = {
    automaticChoice:
      watchedChosenInverter?.automaticChoice ??
      (props.isEditable
        ? props.inverterChoiceDefaultValues.automaticChoice
        : false),
    invertersCombination:
      watchedChosenInverter?.invertersCombination ??
      (props.isEditable
        ? props.inverterChoiceDefaultValues.invertersCombination
        : []),
    wantedCoefficients:
      watchedChosenInverter?.wantedCoefficients ??
      (props.isEditable
        ? props.inverterChoiceDefaultValues.defaultCoefs
        : { power: 0.33, savingMoney: 0.33, quality: 0.34 }),
  }

  return (
    <CollapsibleCard
      cardTitle={invertersT('inverters_combinations')}
      openedByDefault={openedByDefault}
      className="avoid-break border-foreground/50"
      isEditable={props.isEditable}
      isEditMode={props.isEditable ? props.isEditMode : false}
      editableButton={
        props.isEditable ? (
          <EditButton
            isEditMode={props.isEditMode}
            setSectionEditMode={props.setSectionEditMode}
            isEdited={
              props.inverterChoiceDefaultValues.automaticChoice !==
                safeChosenInverterFormValues.automaticChoice ||
              !(
                props.inverterChoiceDefaultValues.invertersCombination
                  .length ===
                  safeChosenInverterFormValues.invertersCombination.length &&
                props.inverterChoiceDefaultValues.invertersCombination.every(
                  (inverter, index) => {
                    return (
                      inverter.count ===
                        Number.parseInt(
                          safeChosenInverterFormValues.invertersCombination[
                            index
                          ].count,
                        ) &&
                      inverter.inverterId ===
                        safeChosenInverterFormValues.invertersCombination[index]
                          .inverterId
                    )
                  },
                )
              ) ||
              (props.inverterChoiceDefaultValues.automaticChoice &&
                (props.inverterChoiceDefaultValues.defaultCoefs.savingMoney !==
                  safeChosenInverterFormValues.wantedCoefficients.savingMoney ||
                  props.inverterChoiceDefaultValues.defaultCoefs.quality !==
                    safeChosenInverterFormValues.wantedCoefficients.quality))
            }
          />
        ) : undefined
      }
    >
      <CardContent className="m-6">
        {props.isEditable && (
          <ModifyInverterCombinationSubSection
            isEditMode={props.isEditMode}
            inverterOptions={props.inverterOptions}
            defaultValues={{
              automaticChoice:
                props.inverterChoiceDefaultValues.automaticChoice,
              defaultCoefs: props.inverterChoiceDefaultValues.defaultCoefs,
              invertersCombination:
                props.inverterChoiceDefaultValues.invertersCombination,
            }}
          />
        )}
        <DataTable
          columns={invertersColumns}
          data={inverters}
          noResultMessage={invertersT('no_inverter_found')}
          commonT={commonT}
        />
      </CardContent>
    </CollapsibleCard>
  )
}

type ModifyInverterCombinationSubSectionProps = {
  isEditMode: boolean
  inverterOptions: {
    label: string
    value: string
  }[]
  defaultValues: {
    automaticChoice: boolean
    invertersCombination: {
      inverterId: string
      count: number
    }[]
    defaultCoefs: { quality: number; savingMoney: number }
  }
}

const ModifyInverterCombinationSubSection = ({
  isEditMode,
  defaultValues,
  inverterOptions,
}: ModifyInverterCombinationSubSectionProps) => {
  const form = useFormContext()
  const currentCoefs = useWatch({
    control: form.control,
    name: 'chosenInverter.wantedCoefficients',
  })
  const currentInvertersCombination = useWatch({
    control: form.control,
    name: 'chosenInverter.invertersCombination',
  })
  const quickQuoteT = useTranslations('users.quick_quote')
  const commonT = useTranslations('common')
  const isAutomaticChoice = form.watch('chosenInverter.automaticChoice')
  const {
    fields: invertersCombinationFields,
    append: appendInverter,
    remove: removeInverter,
  } = useFieldArray({
    control: form.control,
    name: 'chosenInverter.invertersCombination',
  })
  return (
    <div className="mb-4 flex flex-col items-center gap-4">
      {isEditMode && (
        <FormField
          control={form.control}
          name="chosenInverter.automaticChoice"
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
              secondaryLabel={quickQuoteT('inverter_automatic_choice')}
              label={quickQuoteT('inverter_manual_choice')}
            />
          )}
        />
      )}
      {isEditMode && !isAutomaticChoice && (
        <Table
          containerDivClassName={clsx(
            'w-full md:w-3/4 p-6 rounded',
            defaultValues.invertersCombination.length ===
              currentInvertersCombination.length &&
              defaultValues.invertersCombination.every((inverter, index) => {
                return (
                  inverter.count ===
                    Number.parseInt(currentInvertersCombination[index].count) &&
                  inverter.inverterId ===
                    currentInvertersCombination[index].inverterId
                )
              })
              ? 'border border-changed-not'
              : 'border-2 border-changed',
          )}
        >
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">
                {quickQuoteT('model')}
              </TableHead>
              <TableHead className="text-center">{commonT('count')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invertersCombinationFields.map((field, index) => (
              <TableRow key={field.id}>
                <TableCell>
                  <FormField
                    control={form.control}
                    name={`chosenInverter.invertersCombination.${index}.inverterId`}
                    render={({ field }) => (
                      <FormSelect
                        options={inverterOptions.map(({ label, value }) => ({
                          label,
                          value,
                        }))}
                        className={clsx(
                          'w-full space-y-0 md:flex md:w-3/4 md:gap-4',
                          'rounded p-6',
                        )}
                        field={{ ...field, value: field.value ?? '' }}
                      />
                    )}
                  />
                </TableCell>
                <TableCell>
                  <FormField
                    control={form.control}
                    name={`chosenInverter.invertersCombination.${index}.count`}
                    render={({ field }) => (
                      <FormInput
                        type="number"
                        labelClassName="flex md:justify-center items-center md:text-nowrap"
                        className={clsx(
                          'w-full space-y-0 md:flex md:w-3/4 md:gap-4',
                          'rounded p-6',
                        )}
                        placeholder="5"
                        field={{ ...field, value: field.value ?? '' }}
                        onWheel={(e) => e.currentTarget.blur()}
                      />
                    )}
                  />
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="destructive"
                    className="aspect-square h-10 w-10 !p-2"
                    onClick={() => removeInverter(index)}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell colSpan={3} className="text-center">
                <Button
                  type="button"
                  onClick={() => appendInverter({})}
                  className="mb-4 box-border w-full"
                >
                  {quickQuoteT('add_inverter')}
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      )}
      {isEditMode && isAutomaticChoice && (
        <div
          className={clsx(
            'mt-4 w-full rounded p-6 md:flex md:w-3/4',
            'flex flex-col items-center justify-start',
            currentCoefs.savingMoney ===
              defaultValues.defaultCoefs.savingMoney &&
              currentCoefs.quality === defaultValues.defaultCoefs.quality
              ? 'border border-changed-not'
              : 'border-2 border-changed',
          )}
        >
          <CoefsSubSection
            titleKey="coefs_used_to_choose_panels"
            className="mt-4 !border-0"
            titleClassName="!text-base !font-normal"
            currentCoefs={currentCoefs}
          />
        </div>
      )}
    </div>
  )
}

type CoefsSubSectionProps = {
  titleKey?: string
  className?: string
  titleClassName?: string
  currentCoefs: { savingMoney: number; quality: number }
}

export function CoefsSubSection({
  className,
  titleClassName,
  currentCoefs,
  titleKey = 'coefs_used_to_choose_equipment',
}: CoefsSubSectionProps) {
  const quickQuoteT = useTranslations('users.quick_quote')
  const form = useFormContext()
  return (
    <div
      className={clsx(
        'flex w-full flex-col items-center gap-4 border-b',
        className,
      )}
    >
      <h4 className={clsx('text-lg font-semibold', titleClassName)}>
        {quickQuoteT(titleKey)}
      </h4>
      <Table className="mx-auto w-auto">
        <TableHeader>
          <TableRow className="border-none text-center hover:bg-transparent">
            <TableHead>
              <BadgeDollarSign className="h-8 w-8 stroke-primary" />
            </TableHead>
            <TableHead>
              <BadgeCheck className="h-8 w-8 stroke-primary" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="text-center hover:bg-transparent">
            <TableCell>
              {customRoundFloat(currentCoefs.savingMoney, 2)}
            </TableCell>
            <TableCell>{customRoundFloat(currentCoefs.quality, 2)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <div className="w-full max-w-[500px]">
        <Slider
          defaultValue={[1 - currentCoefs.savingMoney]}
          max={1}
          step={0.01}
          min={0}
          onValueChange={(value) => {
            form.setValue(
              'chosenInverter.wantedCoefficients.savingMoney',
              1 - value[0],
            )
            form.setValue('chosenInverter.wantedCoefficients.quality', value[0])
          }}
        />
        <div className="hidden sm:mt-3 sm:block sm:flex sm:w-full sm:flex-row sm:justify-between">
          <span>{quickQuoteT('economical')}</span>
          <span>{quickQuoteT('quality')}</span>
        </div>
      </div>
    </div>
  )
}
