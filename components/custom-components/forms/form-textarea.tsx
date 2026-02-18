import {
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import clsx from 'clsx'
import { ControllerRenderProps, FieldValues, Path } from 'react-hook-form'

interface FormTextAreaProps<T extends FieldValues, U extends Path<T>>
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  placeholder: string
  field: ControllerRenderProps<T, U>
  description?: string
  className?: string
  labelClassName?: string
  textareaClassName?: string
  disabled?: boolean
}

export function FormTextArea<T extends FieldValues, U extends Path<T>>({
  label,
  placeholder,
  field,
  description,
  className,
  labelClassName,
  textareaClassName,
  disabled,
  onChange,
  ...nativeTextareaProps
}: FormTextAreaProps<T, U>) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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
        <Textarea
          disabled={disabled}
          placeholder={placeholder}
          className={textareaClassName}
          {...nativeTextareaProps}
          {...field}
          onChange={handleChange}
        />
      </FormControl>
      {description && <FormDescription>{description}</FormDescription>}
      <FormMessage />
    </FormItem>
  )
}
