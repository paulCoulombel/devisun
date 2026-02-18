import CollapsibleCard from '@/components/collapsible-card'
import { EditButton } from '@/components/custom-components/forms/EditButton'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaHeader,
  CredenzaTitle,
} from '@/components/ui/credenza'
import { FormField, FormLabel } from '@/components/ui/form'
import { formatCurrency } from '@/lib/utils/formatters'
import { IndividualElectricityPriceInDB } from '@/objects/type'
import clsx from 'clsx'
import { User } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { Toaster } from 'sonner'

export type CustomerSectionBaseProps = {
  customerName?: string
  customerAddress?: string
  individualElectricityPrice?: IndividualElectricityPriceInDB
  bankLoan?: {
    amount: number
    rate: number
    duration: number
  }
  openedByDefault: boolean
  isConsentGiven: boolean
}

export type CustomerSectionProps =
  | (CustomerSectionBaseProps & {
      /** This field disables the edit of the section, the button will no longer appear */
      isEditable: true
      isEditMode: boolean
      setSectionEditMode: (isActive: boolean) => void
    })
  | (CustomerSectionBaseProps & {
      isEditable: false
    })

export function CustomerSection({
  customerAddress,
  customerName,
  bankLoan,
  openedByDefault,
  individualElectricityPrice,
  isConsentGiven,
  ...props
}: CustomerSectionProps) {
  const customerT = useTranslations('users.quick_quote.customer')
  const commonT = useTranslations('common')
  const form = useFormContext()
  const [isBankLoanFormOpen, setIsBankLoanFormOpen] = useState<boolean>(false)

  const bankLoanForm:
    | {
        amount: number
        rate: number
        duration: number
      }
    | undefined = form ? form.watch('bankLoan') : bankLoan
  const bankLoanValue =
    !!bankLoanForm &&
    !!bankLoanForm.amount &&
    bankLoanForm.amount > 0 &&
    !!bankLoanForm.rate &&
    !!bankLoanForm.duration &&
    bankLoanForm.duration > 0
      ? bankLoanForm
      : undefined
  const individualElectricityPriceNoDifferentiationValue =
    form && individualElectricityPrice?.contractType === 'NoDifferentiation'
      ? form.watch('individualElectricityPrice.price')
      : individualElectricityPrice?.contractType === 'NoDifferentiation'
        ? individualElectricityPrice?.price
        : undefined
  const individualElectricityPriceHCValue =
    form && individualElectricityPrice?.contractType === 'OffPeaks'
      ? form.watch('individualElectricityPrice.price.HC')
      : individualElectricityPrice?.contractType === 'OffPeaks'
        ? individualElectricityPrice.price?.HC
        : undefined
  const individualElectricityPriceHPValue =
    form && individualElectricityPrice?.contractType === 'OffPeaks'
      ? form.watch('individualElectricityPrice.price.HP')
      : individualElectricityPrice?.contractType === 'OffPeaks'
        ? individualElectricityPrice.price?.HP
        : undefined
  const individualElectricityPriceHPBValue =
    form && individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
      ? form.watch('individualElectricityPrice.price.HPB')
      : individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
        ? individualElectricityPrice?.price?.HPB
        : undefined
  const individualElectricityPriceHCBValue =
    form && individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
      ? form.watch('individualElectricityPrice.price.HCB')
      : individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
        ? individualElectricityPrice?.price?.HCB
        : undefined
  const individualElectricityPriceHPHValue =
    form && individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
      ? form.watch('individualElectricityPrice.price.HPH')
      : individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
        ? individualElectricityPrice?.price?.HPH
        : undefined
  const individualElectricityPriceHCHValue =
    form && individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
      ? form.watch('individualElectricityPrice.price.HCH')
      : individualElectricityPrice?.contractType === 'OffPeaks2Seasons'
        ? individualElectricityPrice?.price?.HCH
        : undefined

  const hasBankLoan = !!bankLoanValue

  const bankLoanDescription = hasBankLoan
    ? customerT('bank_loan_description', {
        bankLoan: formatCurrency(bankLoanValue.amount),
        bankLoanRate: bankLoanValue.rate,
        bankLoanDuration: bankLoanValue.duration,
      })
    : customerT('no_bank_loan')

  return (
    <CollapsibleCard
      className="avoid-break border-foreground/50"
      cardTitle={customerT('customer')}
      icon={<User className="h-8 w-8" />}
      openedByDefault={openedByDefault}
      isEditable={props.isEditable}
      isEditMode={props.isEditable ? props.isEditMode : false}
      editableButton={
        props.isEditable ? (
          <EditButton
            isEditMode={props.isEditMode}
            setSectionEditMode={props.setSectionEditMode}
            isEdited={
              JSON.stringify(bankLoanValue ?? '') !=
                JSON.stringify(bankLoan ?? '') ||
              (!!individualElectricityPrice &&
                individualElectricityPrice.contractType ===
                  'NoDifferentiation' &&
                individualElectricityPriceNoDifferentiationValue !=
                  individualElectricityPrice.price) ||
              (!!individualElectricityPrice &&
                individualElectricityPrice.contractType === 'OffPeaks' &&
                (individualElectricityPriceHCValue !=
                  individualElectricityPrice.price?.HC ||
                  individualElectricityPriceHPValue !=
                    individualElectricityPrice.price?.HP)) ||
              (!!individualElectricityPrice &&
                individualElectricityPrice.contractType ===
                  'OffPeaks2Seasons' &&
                (individualElectricityPriceHPBValue !=
                  individualElectricityPrice.price?.HPB ||
                  individualElectricityPriceHCBValue !=
                    individualElectricityPrice.price?.HCB ||
                  individualElectricityPriceHPHValue !=
                    individualElectricityPrice.price?.HPH ||
                  individualElectricityPriceHCHValue !=
                    individualElectricityPrice.price?.HCH))
            }
          />
        ) : undefined
      }
    >
      <CardContent className="grid grid-cols-1 gap-4 pt-6 lg:grid-cols-2">
        {isConsentGiven && customerAddress && customerName && (
          <>
            <span className="rounded-sm border px-4 py-2">
              {customerT('customer_name') + ' : ' + customerName}
            </span>
            <span className="rounded-sm border px-4 py-2">
              {customerT('customer_address') + ' : ' + customerAddress}
            </span>
          </>
        )}

        {props.isEditable && props.isEditMode ? (
          <>
            {individualElectricityPrice && (
              <IndividualElectricityPriceFormFields
                individualElectricityPrice={individualElectricityPrice}
              />
            )}
            <div
              className={clsx(
                'flex flex-col gap-4 self-center rounded-sm border p-4',
                JSON.stringify(bankLoanValue ?? '') ===
                  JSON.stringify(bankLoan ?? '')
                  ? 'border-changed-not'
                  : 'border-2 border-changed',
              )}
            >
              <div className="text-lg font-semibold">{bankLoanDescription}</div>
              <div className="flex justify-center gap-6 md:gap-10 lg:gap-6">
                {hasBankLoan ? (
                  <>
                    {/* Can't put credenza trigger because of the form.watch, it will cause a re-render 
                  of the button (add battery -> edit battery) and so on close the credenza */}
                    <Button
                      type="button"
                      className="w-full max-w-[250px]"
                      onClick={() => setIsBankLoanFormOpen(!isBankLoanFormOpen)}
                    >
                      {commonT('edit')}
                    </Button>
                    <Button
                      type="button"
                      className="w-full max-w-[250px]"
                      onClick={() => {
                        form.setValue('bankLoan', undefined)
                      }}
                    >
                      {commonT('delete')}
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    className="text-md w-full"
                    onClick={() => setIsBankLoanFormOpen(!isBankLoanFormOpen)}
                  >
                    {customerT('add_bank_loan')}
                  </Button>
                )}
              </div>
            </div>
            <BankLoanForm
              isOpen={isBankLoanFormOpen}
              setIsOpen={setIsBankLoanFormOpen}
              bankLoan={bankLoan}
            />
          </>
        ) : (
          <>
            {individualElectricityPrice && (
              <IndividualElectricityPriceInformation
                individualElectricityPriceNoDifferentiationValue={
                  individualElectricityPriceNoDifferentiationValue
                }
                individualElectricityPriceHCValue={
                  individualElectricityPriceHCValue
                }
                individualElectricityPriceHPValue={
                  individualElectricityPriceHPValue
                }
                individualElectricityPriceHPBValue={
                  individualElectricityPriceHPBValue
                }
                individualElectricityPriceHCBValue={
                  individualElectricityPriceHCBValue
                }
                individualElectricityPriceHPHValue={
                  individualElectricityPriceHPHValue
                }
                individualElectricityPriceHCHValue={
                  individualElectricityPriceHCHValue
                }
                contractType={individualElectricityPrice.contractType}
              />
            )}
            <span className="flex self-center rounded-sm border px-4 py-2">
              {bankLoanDescription}
            </span>
          </>
        )}
      </CardContent>
    </CollapsibleCard>
  )
}

interface BankLoanFormProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  bankLoan?: {
    amount: number
    rate: number
    duration: number
  }
}

export const BankLoanForm = ({
  isOpen,
  setIsOpen,
  bankLoan,
}: BankLoanFormProps) => {
  const customerT = useTranslations('users.quick_quote.customer')
  const commonT = useTranslations('common')
  const form = useFormContext()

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
        <CredenzaContent className="max-h-screen gap-7">
          <CredenzaHeader className="shrink-0">
            <CredenzaTitle className="pb-4 text-center text-3xl font-semibold">
              {customerT('additional_information')}
            </CredenzaTitle>
            <CredenzaDescription className="text-left text-sm">
              {customerT('additional_information_description')}
            </CredenzaDescription>
          </CredenzaHeader>
          <div className="m-4 flex flex-col gap-4 overflow-y-auto md:gap-6">
            <FormField
              name="bankLoan.amount"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  field={{
                    ...field,
                    value: field.value ?? '',
                  }}
                  label={customerT('bank_loan')}
                  labelClassName="text-lg font-semibold"
                  inputClassName="!m-0"
                  className={clsx(
                    'flex flex-col gap-4 rounded-sm border p-4 md:flex-row md:items-center',
                    (bankLoan?.amount ?? '') == (field.value ?? '')
                      ? 'border-changed-not'
                      : 'border-changed',
                  )}
                  type="number"
                  min={0}
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder={customerT('bank_loan_holder')}
                />
              )}
            />
            <FormField
              name="bankLoan.rate"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  className={clsx(
                    'flex flex-col gap-4 rounded-sm border p-4 md:flex-row md:items-center',
                    (bankLoan?.rate ?? '') == (field.value ?? '')
                      ? 'border-changed-not'
                      : 'border-changed',
                  )}
                  label={customerT('bank_loan_rate')}
                  placeholder={customerT('bank_loan_rate_holder')}
                  field={{
                    ...field,
                    value: field.value ?? '',
                  }}
                  type="number"
                />
              )}
            />
            <FormField
              name="bankLoan.duration"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  className={clsx(
                    'flex flex-col gap-4 rounded-sm border p-4 md:flex-row md:items-center',
                    (bankLoan?.duration ?? '') == (field.value ?? '')
                      ? 'border-changed-not'
                      : 'border-changed',
                  )}
                  label={customerT('bank_loan_duration')}
                  placeholder={customerT('bank_loan_duration_holder')}
                  field={{
                    ...field,
                    value: field.value ?? '',
                  }}
                  type="number"
                />
              )}
            />
            <Button
              type="button"
              className="mb-6 mt-6 w-3/4 self-center md:mb-0 md:mt-4 md:w-full"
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

const IndividualElectricityPriceFormFields = ({
  individualElectricityPrice,
}: {
  individualElectricityPrice: IndividualElectricityPriceInDB
}) => {
  const customerT = useTranslations('users.quick_quote.customer')
  const form = useFormContext()
  return (
    <>
      {individualElectricityPrice?.contractType === 'NoDifferentiation' ? (
        <FormField
          name="individualElectricityPrice.price"
          control={form.control}
          render={({ field }) => (
            <FormInput
              field={{
                ...field,
                value: field.value ?? '',
              }}
              label={customerT('electricity_price_no_temporal_differentiation')}
              labelClassName="text-lg font-semibold"
              className={clsx(
                'gap-4 rounded-sm border p-4',
                field.value == individualElectricityPrice.price
                  ? 'border-changed-not'
                  : 'border-2 border-changed',
              )}
              type="number"
              onWheel={(e) => e.currentTarget.blur()}
              placeholder={'[€/kWh]'}
            />
          )}
        />
      ) : individualElectricityPrice?.contractType === 'OffPeaks' ? (
        <div className="grid grid-cols-1 gap-4 rounded-sm border p-4 lg:grid-cols-2">
          <FormLabel className="text-lg lg:col-span-2">
            {customerT('electricity_price_off_peak')}
          </FormLabel>
          <FormField
            name="individualElectricityPrice.price.HC"
            control={form.control}
            render={({ field }) => (
              <FormInput
                field={{
                  ...field,
                  value: field.value ?? '',
                }}
                label={customerT('off_peak_time')}
                labelClassName="text-sm"
                className={clsx(
                  'gap-4 rounded-sm border p-4',
                  field.value == individualElectricityPrice.price?.HC
                    ? 'border-changed-not'
                    : 'border-2 border-changed',
                )}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                placeholder={'[€/kWh]'}
              />
            )}
          />
          <FormField
            name="individualElectricityPrice.price.HP"
            control={form.control}
            render={({ field }) => (
              <FormInput
                field={{
                  ...field,
                  value: field.value ?? '',
                }}
                label={customerT('peak_time')}
                labelClassName="text-sm"
                className={clsx(
                  'gap-4 rounded-sm border p-4',
                  field.value == individualElectricityPrice.price?.HP
                    ? 'border-changed-not'
                    : 'border-2 border-changed',
                )}
                type="number"
                onWheel={(e) => e.currentTarget.blur()}
                placeholder={'[€/kWh]'}
              />
            )}
          />
        </div>
      ) : (
        individualElectricityPrice?.contractType === 'OffPeaks2Seasons' && (
          <div className="grid grid-cols-1 gap-4 rounded-sm border p-4 lg:grid-cols-2">
            <FormLabel className="text-lg lg:col-span-2">
              {customerT('electricity_price_off_peak_2_seasons')}
            </FormLabel>
            <FormField
              name="individualElectricityPrice.price.HCH"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  field={{
                    ...field,
                    value: field.value ?? '',
                  }}
                  label={customerT('off_peak_time_winter')}
                  labelClassName="text-sm"
                  className={clsx(
                    'gap-4 rounded-sm border p-4',
                    field.value == individualElectricityPrice.price?.HCH
                      ? 'border-changed-not'
                      : 'border-2 border-changed',
                  )}
                  type="number"
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder={'[€/kWh]'}
                />
              )}
            />
            <FormField
              name="individualElectricityPrice.price.HPH"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  field={{
                    ...field,
                    value: field.value ?? '',
                  }}
                  label={customerT('peak_time_winter')}
                  labelClassName="text-sm"
                  className={clsx(
                    'gap-4 rounded-sm border p-4',
                    field.value == individualElectricityPrice.price?.HPH
                      ? 'border-changed-not'
                      : 'border-2 border-changed',
                  )}
                  type="number"
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder={'[€/kWh]'}
                />
              )}
            />
            <FormField
              name="individualElectricityPrice.price.HCB"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  field={{
                    ...field,
                    value: field.value ?? '',
                  }}
                  label={customerT('off_peak_time_summer')}
                  labelClassName="text-sm"
                  className={clsx(
                    'gap-4 rounded-sm border p-4',
                    field.value == individualElectricityPrice.price?.HCB
                      ? 'border-changed-not'
                      : 'border-2 border-changed',
                  )}
                  type="number"
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder={'[€/kWh]'}
                />
              )}
            />
            <FormField
              name="individualElectricityPrice.price.HPB"
              control={form.control}
              render={({ field }) => (
                <FormInput
                  field={{
                    ...field,
                    value: field.value ?? '',
                  }}
                  label={customerT('peak_time_summer')}
                  labelClassName="text-sm"
                  className={clsx(
                    'gap-4 rounded-sm border p-4',
                    field.value == individualElectricityPrice.price?.HPB
                      ? 'border-changed-not'
                      : 'border-2 border-changed',
                  )}
                  type="number"
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder={'[€/kWh]'}
                />
              )}
            />
          </div>
        )
      )}
    </>
  )
}

const IndividualElectricityPriceInformation = ({
  individualElectricityPriceNoDifferentiationValue,
  individualElectricityPriceHCValue,
  individualElectricityPriceHPValue,
  individualElectricityPriceHPBValue,
  individualElectricityPriceHCBValue,
  individualElectricityPriceHPHValue,
  individualElectricityPriceHCHValue,
  contractType,
}: {
  individualElectricityPriceNoDifferentiationValue: number
  individualElectricityPriceHCValue: number
  individualElectricityPriceHPValue: number
  individualElectricityPriceHPBValue: number
  individualElectricityPriceHCBValue: number
  individualElectricityPriceHPHValue: number
  individualElectricityPriceHCHValue: number
  contractType?: 'NoDifferentiation' | 'OffPeaks' | 'OffPeaks2Seasons'
}) => {
  const customerT = useTranslations('users.quick_quote.customer')
  return (
    <span className="rounded-sm border px-4 py-2">
      {contractType === 'NoDifferentiation' ? (
        customerT('electricity_price_no_temporal_differentiation') +
        ' : ' +
        formatCurrency(individualElectricityPriceNoDifferentiationValue) +
        '/kWh'
      ) : contractType === 'OffPeaks' ? (
        <>
          {customerT('electricity_price_off_peak') + ' : '}
          <br />
          <br />
          {customerT('off_peak_time') +
            ' : ' +
            formatCurrency(individualElectricityPriceHCValue) +
            '/kWh, '}
          <br />
          {customerT('peak_time') +
            ' : ' +
            formatCurrency(individualElectricityPriceHPValue) +
            '/kWh'}
        </>
      ) : contractType === 'OffPeaks2Seasons' ? (
        <>
          {customerT('electricity_price_off_peak_2_seasons') + ' : '}
          <br />
          <br />
          {customerT('off_peak_time_winter') +
            ' : ' +
            formatCurrency(individualElectricityPriceHCHValue) +
            '/kWh, '}
          <br />
          {customerT('peak_time_winter') +
            ' : ' +
            formatCurrency(individualElectricityPriceHPHValue) +
            '/kWh, '}
          <br />
          {customerT('off_peak_time_summer') +
            ' : ' +
            formatCurrency(individualElectricityPriceHCBValue) +
            '/kWh, '}
          <br />
          {customerT('peak_time_summer') +
            ' : ' +
            formatCurrency(individualElectricityPriceHPBValue) +
            '/kWh'}
        </>
      ) : null}
    </span>
  )
}
