import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Switch } from '@/components/ui/switch'
import clsx from 'clsx'
import { ControllerRenderProps, FieldValues, Path } from 'react-hook-form'

interface FormSwitchProps<T extends FieldValues, U extends Path<T>> {
  label: string
  secondaryLabel?: string
  field: ControllerRenderProps<T, U>
  description?: string
  className?: string
  labelClassName?: string
  switchClassName?: string
  disabled?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function FormSwitch<T extends FieldValues, U extends Path<T>>({
  label,
  secondaryLabel,
  field,
  description,
  className,
  labelClassName,
  switchClassName,
  disabled,
  onCheckedChange,
}: FormSwitchProps<T, U>) {
  const handleCheckedChange = (checked: boolean) => {
    field.onChange(checked)
    onCheckedChange?.(checked)
  }

  return (
    <FormItem
      className={clsx(
        'flex flex-row items-center justify-between rounded-lg border p-4',
        className,
      )}
    >
      <div className="space-y-0.5">
        <FormLabel className={clsx('text-base', labelClassName)}>
          {label}
        </FormLabel>
        {description && (
          <div className="text-sm text-muted-foreground">{description}</div>
        )}
      </div>
      <FormControl>
        <Switch
          disabled={disabled}
          checked={field.value}
          onCheckedChange={handleCheckedChange}
          className={clsx(
            'dark:border-[#807f7d] dark:data-[state=checked]:border-border',
            switchClassName,
          )}
          thumbClassName="dark:transition-colors dark:data-[state=checked]:bg-background dark:data-[state=unchecked]:bg-[#807f7d]"
        />
      </FormControl>
      {secondaryLabel && (
        <FormLabel className={clsx('!mt-0 text-base', labelClassName)}>
          {secondaryLabel}
        </FormLabel>
      )}
      <FormMessage />
    </FormItem>
  )
}
