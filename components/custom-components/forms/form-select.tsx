import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import clsx from 'clsx'
import { ControllerRenderProps, FieldValues, Path } from 'react-hook-form'

export type FormSelectProps<T extends FieldValues, U extends Path<T>> = {
  field: ControllerRenderProps<T, U>
  options: { value: string; label: string }[] | undefined
  label?: string
  labelClassName?: string
  className?: string
  placeholder?: string
  disabled?: boolean
  onValueChange?: (value: string) => void
}

export function FormSelect<T extends FieldValues, U extends Path<T>>({
  className,
  disabled,
  label,
  labelClassName,
  placeholder,
  field,
  options,
  onValueChange,
}: FormSelectProps<T, U>) {
  const handleValueChange = (value: string) => {
    field.onChange(value)
    if (onValueChange) {
      onValueChange(value)
    }
  }
  return (
    <FormItem className={className}>
      <FormLabel className={clsx('text-lg', labelClassName)}>{label}</FormLabel>
      <Select
        onValueChange={handleValueChange}
        value={field.value}
        defaultValue={field.value}
        disabled={disabled}
      >
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          {options?.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  )
}
