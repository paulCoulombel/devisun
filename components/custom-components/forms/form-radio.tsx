import {
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import clsx from 'clsx'
import { ControllerRenderProps, FieldValues, Path } from 'react-hook-form'

interface FormRadioProps<T extends FieldValues, U extends Path<T>>
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  field: ControllerRenderProps<T, U>
  description?: string
  className?: string
  labelClassName?: string
  radioClassName?: string
  areaDisabled?: boolean
  radioButtons: { label: string; id: string }[]
}

export function FormRadio<T extends FieldValues, U extends Path<T>>({
  label,
  field,
  description,
  className,
  labelClassName,
  radioClassName,
  areaDisabled,
  radioButtons,
}: FormRadioProps<T, U>) {
  return (
    <FormItem className={className}>
      {label && (
        <FormLabel className={clsx('text-lg', labelClassName)}>
          {label}
        </FormLabel>
      )}
      <FormControl>
        <RadioGroup
          onValueChange={field.onChange}
          defaultValue={field.value}
          className={radioClassName}
          aria-disabled={areaDisabled}
        >
          {radioButtons.map(({ id, label }) => (
            <FormItem className="flex items-center gap-3 space-y-0" key={id}>
              <FormControl>
                <RadioGroupItem value={id} />
              </FormControl>
              <FormLabel className="font-normal">{label}</FormLabel>
            </FormItem>
          ))}
        </RadioGroup>
      </FormControl>
      {description && <FormDescription>{description}</FormDescription>}
    </FormItem>
  )
}
