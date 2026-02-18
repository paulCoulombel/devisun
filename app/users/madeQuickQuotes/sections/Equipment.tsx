'use client'
import CollapsibleCard from '@/components/collapsible-card'
import { EditButton } from '@/components/custom-components/forms/EditButton'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormRadio } from '@/components/custom-components/forms/form-radio'
import { FormSelect } from '@/components/custom-components/forms/form-select'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaHeader,
  CredenzaTitle,
} from '@/components/ui/credenza'
import { FormField } from '@/components/ui/form'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { customRoundFloat, formatCurrency } from '@/lib/utils/formatters'
import clsx from 'clsx'
import {
  BadgeCheck,
  BadgeDollarSign,
  BatteryCharging,
  Wrench,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import React from 'react'

import { useFormContext, useWatch } from 'react-hook-form'
import { Toaster } from 'sonner'
type EquipmentBaseProps = {
  structureLabel: string
  acCableDistance: number
  battery: {
    capacityInkWh: number
    isVirtual: boolean
    price: number
  }
  openedByDefault: boolean
}
export type EquipmentProps =
  | (EquipmentBaseProps & {
      /** This field disables the edit of the section, the button will no longer appear */
      isEditable: true
      isEditMode: boolean
      setSectionEditMode: (isActive: boolean) => void
      structureList: { id: string; label: string }[]
      defaultStructureId: string
    })
  | (EquipmentBaseProps & {
      isEditable: false
    })

export function EquipmentSection({
  structureLabel,
  acCableDistance,
  battery,
  openedByDefault,
  ...props
}: EquipmentProps) {
  const quickQuoteT = useTranslations('users.quick_quote')
  const form = useFormContext()
  const structureIdValue = form ? form.watch('structureId') : ''
  const acCableDistanceValue = props.isEditable
    ? form.watch('acCableDistance')
    : ''
  const batteryCapacityInkWhValue = form
    ? form.watch('battery.capacityInkWh') === ''
      ? 0
      : form.watch('battery.capacityInkWh')
    : battery.capacityInkWh

  const isBatteryVirtualValue = form
    ? form.watch('battery.type') === 'virtualBattery'
    : battery.isVirtual
  const batteryPriceValue = form
    ? form.watch('battery.price') === ''
      ? 0
      : form.watch('battery.price')
    : battery.price
  return (
    <CollapsibleCard
      className="avoid-break border-foreground/50"
      cardTitle={quickQuoteT('equipment')}
      icon={<Wrench className="h-8 w-8" />}
      openedByDefault={openedByDefault}
      isEditable={props.isEditable}
      isEditMode={props.isEditable ? props.isEditMode : false}
      editableButton={
        props.isEditable ? (
          <EditButton
            isEditMode={props.isEditMode}
            setSectionEditMode={props.setSectionEditMode}
            isEdited={
              // Ensure the section remains open if a value has changed
              structureIdValue !== props.defaultStructureId ||
              acCableDistanceValue != acCableDistance ||
              batteryCapacityInkWhValue != battery.capacityInkWh ||
              batteryPriceValue != battery.price
            }
          />
        ) : undefined
      }
    >
      <CardContent className="space-y-6 bg-transparent pt-6">
        {/* <CoefsSubSection coefs={coefs} /> */}
        {props.isEditable ? (
          <StructureCableBatterySubsection
            structureLabel={structureLabel}
            acCableDistance={acCableDistance}
            isEditable={true}
            isEditMode={props.isEditMode}
            battery={battery}
            structureList={props.structureList}
            structureId={props.defaultStructureId}
            batteryCapacityInkWhValue={batteryCapacityInkWhValue}
            batteryPriceValue={batteryPriceValue}
            isBatteryVirtualValue={isBatteryVirtualValue}
          />
        ) : (
          <StructureCableBatterySubsection
            structureLabel={structureLabel}
            acCableDistance={acCableDistance}
            battery={battery}
            isEditable={false}
          />
        )}
      </CardContent>
    </CollapsibleCard>
  )
}

type CoefsSubSectionProps = {
  coefs: { quality: number; power: number; savingMoney: number }
  titleKey?: string
  className?: string
  titleClassName?: string
}

export function CoefsSubSection({
  className,
  titleClassName,
  coefs: { power, quality, savingMoney },
  titleKey = 'coefs_used_to_choose_equipment',
}: CoefsSubSectionProps) {
  const quickQuoteT = useTranslations('users.quick_quote')
  return (
    <div
      className={clsx('flex flex-col items-center gap-4 border-b', className)}
    >
      <h4 className={clsx('text-lg font-semibold', titleClassName)}>
        {quickQuoteT(titleKey)}
      </h4>
      <Table className="mx-auto w-auto">
        <TableHeader>
          <TableRow className="border-none text-center hover:bg-transparent">
            <TableHead>
              <BadgeCheck className="h-8 w-8 stroke-primary" />
            </TableHead>
            <TableHead>
              <BatteryCharging className="h-8 w-8 stroke-primary" />
            </TableHead>
            <TableHead>
              <BadgeDollarSign className="h-8 w-8 stroke-primary" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="text-center hover:bg-transparent">
            <TableCell>{customRoundFloat(quality, 2)}</TableCell>
            <TableCell>{customRoundFloat(power, 2)}</TableCell>
            <TableCell>{customRoundFloat(savingMoney, 2)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}

type StructureCableSubsectionBaseProps = {
  structureLabel: string
  acCableDistance: number
  battery: {
    capacityInkWh: number
    price: number
    isVirtual: boolean
  }
}
export type StructureCableSubsectionProps =
  | (StructureCableSubsectionBaseProps & {
      isEditable: true
      isEditMode: boolean
      structureList: { id: string; label: string }[]
      structureId: string
      batteryCapacityInkWhValue: number
      batteryPriceValue: number
      isBatteryVirtualValue: boolean
    })
  | (StructureCableSubsectionBaseProps & {
      isEditable: false
    })

export function StructureCableBatterySubsection({
  structureLabel,
  acCableDistance,
  battery,
  ...props
}: StructureCableSubsectionProps) {
  const quickQuoteT = useTranslations('users.quick_quote')
  const commonT = useTranslations('common')
  const form = useFormContext()

  const batteryPriceFormatted = props.isEditable
    ? props.isBatteryVirtualValue
      ? `${formatCurrency(props.batteryPriceValue)}/${quickQuoteT('month')}`
      : formatCurrency(props.batteryPriceValue)
    : battery.isVirtual
      ? `${formatCurrency(battery.price)}/${quickQuoteT('month')}`
      : formatCurrency(battery.price)

  const hasBattery = props.isEditable
    ? props.batteryCapacityInkWhValue > 0
    : battery.capacityInkWh > 0
  const batteryDescription = hasBattery
    ? quickQuoteT('battery_description', {
        batteryCapacityInkWh: props.isEditable
          ? props.batteryCapacityInkWhValue
          : battery.capacityInkWh,
        batteryPrice: batteryPriceFormatted,
        batteryType: props.isEditable
          ? props.isBatteryVirtualValue
            ? quickQuoteT('virtual_battery')
            : quickQuoteT('chemical_battery')
          : battery.isVirtual
            ? quickQuoteT('virtual_battery')
            : quickQuoteT('chemical_battery'),
      })
    : quickQuoteT('no_battery')

  const [isBatteryFormOpen, setIsBatteryFormOpen] = React.useState(false)
  return (
    <div className="grid-cols grid w-full gap-4 pb-6 pt-6 lg:grid-cols-2">
      {props.isEditable && props.isEditMode ? (
        <>
          <FormField
            name="structureId"
            control={form.control}
            render={({ field }) => (
              <FormSelect
                options={props.structureList.map(({ id, label }) => ({
                  value: id,
                  label,
                }))}
                field={field}
                label={quickQuoteT('structure_label')}
                labelClassName="text-lg font-semibold"
                className={clsx(
                  'gap-4 rounded-sm border p-4',
                  field.value === props.structureId
                    ? 'border-changed-not'
                    : 'border-2 border-changed',
                )}
                placeholder={quickQuoteT('structure_label')}
              />
            )}
          />
          <FormField
            name="acCableDistance"
            control={form.control}
            render={({ field }) => (
              <FormInput
                field={field}
                label={quickQuoteT('ac_cable_distance')}
                labelClassName="text-lg font-semibold"
                className={clsx(
                  'gap-4 rounded-sm border p-4',
                  field.value == acCableDistance
                    ? 'border-changed-not'
                    : 'border-2 border-changed',
                )}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                placeholder={'50'}
              />
            )}
          />
          <div
            className={clsx(
              'flex flex-col gap-4 rounded-sm border p-4 lg:col-span-full lg:w-1/2 lg:justify-self-center',
              props.batteryCapacityInkWhValue == battery.capacityInkWh &&
                props.batteryPriceValue == battery.price
                ? 'border-changed-not'
                : 'border-2 border-changed',
            )}
          >
            <div className="text-lg font-semibold">{batteryDescription}</div>
            <div className="flex justify-center gap-6 md:gap-10 lg:gap-6">
              {hasBattery ? (
                <>
                  {/* Can't put credenza trigger because of the form.watch, it will cause a re-render
                  of the button (add battery -> edit battery) and so on close the credenza */}
                  <Button
                    type="button"
                    className="w-full max-w-[250px]"
                    onClick={() => setIsBatteryFormOpen(!isBatteryFormOpen)}
                  >
                    {commonT('edit')}
                  </Button>
                  <Button
                    type="button"
                    className="w-full max-w-[250px]"
                    onClick={() => {
                      form.setValue('battery.capacityInkWh', '')
                      form.setValue('battery.type', 'virtualBattery')
                      form.setValue('battery.price', '')
                    }}
                  >
                    {commonT('delete')}
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  className="text-md w-full"
                  onClick={() => setIsBatteryFormOpen(!isBatteryFormOpen)}
                >
                  {quickQuoteT('add_battery')}
                </Button>
              )}
            </div>
          </div>
          <BatteryForm
            isOpen={isBatteryFormOpen}
            setIsOpen={setIsBatteryFormOpen}
            battery={battery}
          />
        </>
      ) : (
        <>
          <span className="rounded-sm border px-4 py-2">
            {quickQuoteT('structure_label') + ' : ' + structureLabel}
          </span>
          <span className="rounded-sm border px-4 py-2">
            {quickQuoteT('ac_cable_distance') + ' : ' + acCableDistance + ' m'}
          </span>
          <span className="rounded-sm border px-4 py-2 lg:col-span-full lg:w-1/2 lg:justify-self-center">
            {batteryDescription}
          </span>
        </>
      )}
    </div>
  )
}

interface BatteryFormProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  battery: {
    capacityInkWh: number
    isVirtual: boolean
    price: number
  }
}

export const BatteryForm = ({
  isOpen,
  setIsOpen,
  battery,
}: BatteryFormProps) => {
  const quickQuoteT = useTranslations('users.quick_quote')
  const commonT = useTranslations('common')
  const form = useFormContext()

  const watchedBatteryType = useWatch({
    control: form.control,
    name: 'battery.type',
  })

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.stopPropagation()
          setIsOpen(false)
        }
      }}
    >
      <Credenza open={isOpen} onOpenChange={setIsOpen}>
        {/* Can't put credenza trigger because of the form.watch, it will cause a re-render of the button (add battery -> edit battery)
      and so on close the credenza */}
        <CredenzaContent className="max-h-screen gap-7">
          <CredenzaHeader className="shrink-0">
            <CredenzaTitle className="pb-4 text-center text-3xl font-semibold">
              {quickQuoteT('battery_information')}
            </CredenzaTitle>
            <CredenzaDescription className="text-left text-sm">
              {quickQuoteT('battery_information_description')}
            </CredenzaDescription>
          </CredenzaHeader>
          <div className="m-4 mb-0 flex flex-col gap-4 overflow-y-auto md:gap-6">
            <FormField
              name="battery.type"
              control={form.control}
              render={({ field }) => (
                <FormRadio
                  radioButtons={[
                    {
                      label: quickQuoteT('virtual_battery'),
                      id: 'virtualBattery',
                    },
                    {
                      label: quickQuoteT('chemical_battery'),
                      id: 'chemicalBattery',
                    },
                  ]}
                  field={field}
                  radioClassName="flex flex-col md:flex-row md:gap-8"
                  className={clsx(
                    'space-y-3 rounded-lg border p-4',
                    field.value !==
                      (battery.isVirtual ? 'virtualBattery' : 'chemicalBattery')
                      ? 'border-changed'
                      : 'border-changed-not',
                    battery.capacityInkWh === 0 ? 'border-changed' : '', // If the user add a battery
                  )}
                  labelClassName="font-semibold"
                  label={quickQuoteT('battery_type')}
                />
              )}
            />
            <FormField
              name="battery.capacityInkWh"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  field={field}
                  label={quickQuoteT('battery_capacity')}
                  labelClassName="text-lg font-semibold"
                  inputClassName="!m-0"
                  className={clsx(
                    'flex flex-col gap-4 rounded-sm border p-4 md:flex-row md:items-center',
                    battery.capacityInkWh == field.value
                      ? 'border-changed-not'
                      : 'border-changed',
                    battery.capacityInkWh == 0 ? 'border-changed' : '', // If the user add a battery
                  )}
                  type="number"
                  min={0}
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder={'[kWh]'}
                />
              )}
            />
            <FormField
              name="battery.price"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  field={field}
                  label={
                    watchedBatteryType === 'virtualBattery'
                      ? quickQuoteT('monthly_virtual_battery_price')
                      : quickQuoteT('chemical_battery_price')
                  }
                  labelClassName="text-lg font-semibold"
                  inputClassName="!m-0"
                  className={clsx(
                    'flex flex-col gap-4 rounded-sm border border-primary p-4 lg:flex-row lg:items-center',
                    battery.price == (field.value === '' ? 0 : field.value)
                      ? 'border-changed-not'
                      : 'border-changed',
                    battery.capacityInkWh == 0 ? 'border-changed' : '', // If the user add battery
                  )}
                  type="number"
                  min={0}
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder={
                    watchedBatteryType === 'virtualBattery'
                      ? `[€/${quickQuoteT('month')}]`
                      : '[€]'
                  }
                />
              )}
            />
            <Button
              type="button"
              className="mb-4 mt-6 w-3/4 self-center md:mb-0 md:mt-4 md:w-full"
              onClick={() => setIsOpen(false)}
            >
              {commonT('ok')}
            </Button>
          </div>
          <Toaster richColors />
        </CredenzaContent>
      </Credenza>
    </div>
  )
}
