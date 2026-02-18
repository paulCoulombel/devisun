import CollapsibleCard from '@/components/collapsible-card'
import { EditButton } from '@/components/custom-components/forms/EditButton'
import { FormInput } from '@/components/custom-components/forms/form-input'
import { DevisunLogo } from '@/components/custom-components/icons/devisun-logo'
import NumberTicker from '@/components/magicui/number-ticker'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { FormField } from '@/components/ui/form'
import clsx from 'clsx'
import { Info } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'

type PricePowerBaseProps = {
  totalPrice: number
  totalPower: number
  quickQuoteName: string
  openedByDefault: boolean
}

export type PricePowerSectionProps =
  | (PricePowerBaseProps & {
      /** This field disables the edit of the section, the button will no longer appear */
      isEditable: false
    })
  | (PricePowerBaseProps & {
      isEditable: true
      isEditMode: boolean
      setSectionEditMode: (isActive: boolean) => void
      defaultValues: {
        priceLimit: string
        powerLimit: string
      }
    })

export function PricePowerSection({
  totalPower,
  totalPrice,
  quickQuoteName,
  openedByDefault,
  ...props
}: PricePowerSectionProps) {
  const roundToUpperSlice = (value: number, slice: number) => {
    return Math.ceil(value / slice) * slice
  }
  const [isBeforeTax, setIsBeforeTax] = useState(true)
  const quickQuoteT = useTranslations('users.quick_quote')
  const form = useFormContext()
  let bothLimitsDefined = false
  if (props.isEditable) {
    var priceLimitValue = useWatch({
      control: form.control,
      name: 'priceLimit',
    })
    var powerLimitValue = useWatch({
      control: form.control,
      name: 'powerLimit',
    })
    bothLimitsDefined = priceLimitValue !== '' && powerLimitValue !== ''
  }
  return (
    <CollapsibleCard
      cardTitle={quickQuoteName}
      icon={<DevisunLogo className="h-10 w-10 fill-current" />}
      openedByDefault={openedByDefault}
      isEditable={props.isEditable}
      editableButton={
        props.isEditable ? (
          <EditButton
            isEditMode={props.isEditMode}
            setSectionEditMode={props.setSectionEditMode}
            isEdited={
              props.defaultValues.priceLimit != priceLimitValue ||
              props.defaultValues.powerLimit != powerLimitValue
            }
          />
        ) : undefined
      }
      isEditMode={props.isEditable ? props.isEditMode : false}
      className="avoid-break border-foreground/50"
    >
      <CardContent>
        <div className="flex flex-col items-center justify-center gap-4 pt-4 lg:flex-row">
          <div className="flex w-full flex-col justify-center gap-6">
            <div className="relative flex w-full flex-col items-center justify-center space-y-3">
              <div className="flex items-center justify-center">
                <NumberTicker
                  value={roundToUpperSlice(
                    isBeforeTax ? totalPrice : totalPrice * 1.2,
                    500,
                  )}
                  direction="up"
                  className="text-4xl font-bold text-foreground"
                />
                <span className="text-4xl font-bold text-foreground">
                  &nbsp;€
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                className="absolute top-7 h-8 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                onClick={() => setIsBeforeTax(!isBeforeTax)}
              >
                {isBeforeTax
                  ? quickQuoteT('before_tax')
                  : quickQuoteT('all_taxes_included')}
              </Button>
            </div>
            {props.isEditable && props.isEditMode && (
              <FormField
                control={form.control}
                name="priceLimit"
                render={({ field }) => (
                  <FormInput
                    field={{ ...field, value: field.value ?? '' }}
                    label={quickQuoteT('maximum_price')}
                    labelClassName="text-md"
                    type="number"
                    className={clsx(
                      'rounded-sm border p-4',
                      field.value == props.defaultValues.priceLimit
                        ? 'border-changed-not'
                        : 'border-2 border-changed',
                    )}
                    onWheel={(e) => e.currentTarget.blur()}
                    placeholder={quickQuoteT('no_limit_defined')}
                  />
                )}
              />
            )}
          </div>
          <div
            className={clsx(
              'h-[2px] w-full bg-border lg:w-[2px]',
              props.isEditable && props.isEditMode ? 'lg:h-36' : 'lg:h-16',
            )}
          ></div>
          <div className="flex w-full flex-col justify-center gap-6">
            <div className="flex w-full items-center justify-center">
              <NumberTicker
                value={totalPower}
                direction="up"
                className="text-4xl font-bold text-foreground"
              />
              <span className="ml-1 text-3xl font-bold text-foreground">
                &nbsp;kWc
              </span>
            </div>
            {props.isEditable && props.isEditMode && (
              <FormField
                control={form.control}
                name="powerLimit"
                render={({ field }) => (
                  <FormInput
                    field={{ ...field, value: field.value ?? '' }}
                    className={clsx(
                      'rounded-sm border p-4',
                      field.value == props.defaultValues.powerLimit
                        ? 'border-changed-not'
                        : 'border-2 border-changed',
                    )}
                    labelClassName="text-md "
                    type="number"
                    onWheel={(e) => e.currentTarget.blur()}
                    label={quickQuoteT('maximum_power')}
                    placeholder={quickQuoteT('no_limit_defined')}
                  />
                )}
              />
            )}
          </div>
        </div>
        {props.isEditable && props.isEditMode && bothLimitsDefined && (
          <div className="flex items-center justify-center gap-1 pt-10 text-center text-accent-foreground">
            <Info className="inline h-4 w-4 flex-none" />
            {quickQuoteT('both_limits_defined')}
          </div>
        )}
      </CardContent>
    </CollapsibleCard>
  )
}
