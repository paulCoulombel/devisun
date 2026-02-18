'use client'

import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { ControllerRenderProps, FieldValues, Path } from 'react-hook-form'

interface FormInputWithSuggestionsProps<
  T extends FieldValues,
  U extends Path<T>,
> extends React.HTMLAttributes<HTMLInputElement> {
  /** This field property comes from the render method of a FormField */
  field: ControllerRenderProps<T, U>
  /** The label of the input */
  label: string
  /** The list of suggestions, with their labels and values */
  suggestions: {
    label: string
    value: string
  }[]
  /** If passed, this prop will add a filtering option for the suggestions, based on their labels */
  commandInput?: {
    placeholder: string
  }
  /**
   * This allows the suggestions to be filtered by the input and not by the command Input.
   */
  filterSuggestionsWithInput?: boolean
  /** This prop allows to hide the suggestions values, by default in gray on the right of each suggestion */
  showSuggestionsValues?: boolean
  unit?: string
  inputPlaceholder: string
  description?: string
  className?: string
  labelClassName?: string
  inputClassName?: string
  disabled?: boolean
}

export function FormInputWithSuggestions<
  T extends FieldValues,
  U extends Path<T>,
>({
  label,
  inputPlaceholder,
  field,
  description,
  className,
  labelClassName,
  inputClassName,
  suggestions,
  disabled,
  commandInput,
  unit,
  filterSuggestionsWithInput,
  showSuggestionsValues = true,
  ...nativeInputProps
}: FormInputWithSuggestionsProps<T, U>) {
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const commandInputRef = useRef<HTMLInputElement | null>(null)
  const handleFocus = () => {
    setIsOpen(true)
  }
  const handleBlur = () => {
    setTimeout(() => {
      if (
        document.activeElement !== inputRef.current &&
        (document.activeElement !== commandInputRef.current || !commandInput)
      ) {
        setIsOpen(false)
      }
    }, 100)
  }

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus()
        const currentValueLength = inputRef.current?.value.length
        inputRef.current?.setSelectionRange(
          currentValueLength || 0,
          currentValueLength || 0,
        )
      }, 0)
    }
  }, [isOpen])
  const filteredSuggestions = filterSuggestionsWithInput
    ? suggestions.filter((suggestion) =>
        suggestion.label
          .toLowerCase()
          .includes(field.value?.toLowerCase() || ''),
      )
    : suggestions
  return (
    <FormItem className={className}>
      <FormLabel className={clsx('text-lg', labelClassName)}>{label}</FormLabel>
      <FormControl>
        <Popover open={isOpen}>
          <PopoverTrigger asChild>
            <Input
              type="text"
              placeholder={inputPlaceholder}
              className={clsx(inputClassName)}
              onFocus={handleFocus}
              onBlur={() => {
                field.onBlur()
                handleBlur()
              }}
              value={field.value}
              onChange={field.onChange}
              disabled={disabled || field.disabled}
              name={field.name}
              ref={(element) => {
                field.ref(element)
                inputRef.current = element
              }}
              {...nativeInputProps}
            />
          </PopoverTrigger>
          <PopoverContent className="w-[300px] p-0" align="start">
            <Command>
              {commandInput && (
                <CommandInput
                  autoFocus={false}
                  ref={commandInputRef}
                  onBlur={handleBlur}
                  placeholder={commandInput?.placeholder}
                />
              )}
              <CommandList>
                {filteredSuggestions.map((suggestion) => (
                  <CommandItem
                    className="relative"
                    value={suggestion.label}
                    key={suggestion.value}
                    onSelect={() => {
                      if (inputRef.current) {
                        inputRef.current.value = suggestion.value
                      }
                      field.onChange(suggestion.value)
                      setIsOpen(false)
                    }}
                  >
                    {suggestion.label}
                    {showSuggestionsValues && (
                      <span className="absolute right-2 text-gray-400">
                        {suggestion.value + (unit ? unit : '')}
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </FormControl>
      {description && <FormDescription>{description}</FormDescription>}
      <FormMessage />
    </FormItem>
  )
}
