import {
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import clsx from 'clsx'
import { ControllerRenderProps, FieldValues, Path } from 'react-hook-form'

interface FormInputProps<T extends FieldValues, U extends Path<T>>
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  placeholder: string
  field: ControllerRenderProps<T, U>
  description?: string
  className?: string
  labelClassName?: string
  inputClassName?: string
  disabled?: boolean
}

export function FormInput<T extends FieldValues, U extends Path<T>>({
  label,
  placeholder,
  field,
  description,
  type = 'text',
  className,
  labelClassName,
  inputClassName,
  disabled,
  onChange,
  ...nativeInputProps
}: FormInputProps<T, U>) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    field.onChange(e)
    if (onChange) {
      onChange(e)
    }
  }
  return (
    <FormItem className={className}>
      {label && (
        <FormLabel className={clsx('text-lg', labelClassName)}>
          {label}
        </FormLabel>
      )}
      <FormControl>
        <Input
          disabled={disabled}
          placeholder={placeholder}
          className={inputClassName}
          type={type}
          {...nativeInputProps}
          {...field}
          onChange={handleChange}
        />
      </FormControl>
      {description && <FormDescription>{description}</FormDescription>}
      <FormMessage />
    </FormItem>
  )
}
