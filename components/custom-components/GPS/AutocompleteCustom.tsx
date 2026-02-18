import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { useMapsLibrary } from '@vis.gl/react-google-maps'
import { FormEvent, useCallback, useState } from 'react'
import { useAutocompleteSuggestions } from './hooks/useAutocompleteSuggestions'

interface Props {
  onPlaceSelect: (place: google.maps.places.Place | null) => void
}

export const AutocompleteCustom = ({ onPlaceSelect }: Props) => {
  const places = useMapsLibrary('places')

  const [inputValue, setInputValue] = useState<string>('')
  const { suggestions, resetSession } = useAutocompleteSuggestions(inputValue)

  const handleInput = useCallback((event: FormEvent<HTMLInputElement>) => {
    setInputValue((event.target as HTMLInputElement).value)
  }, [])

  const handleSuggestionClick = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!places) return
      if (!suggestion.placePrediction) return

      const place = suggestion.placePrediction.toPlace()

      await place.fetchFields({
        fields: ['location'],
      })

      setInputValue('')

      // calling fetchFields invalidates the session-token, so we now have to call
      // resetSession() so a new one gets created for further search
      resetSession()

      onPlaceSelect(place)
    },
    [places, onPlaceSelect],
  )

  return (
    <>
      <Command className="m-[10px]" shouldFilter={false}>
        <CommandInput
          value={inputValue}
          onInput={(event) => handleInput(event)}
          placeholder="Search for a place"
        />
        <CommandList>
          {suggestions.map((suggestion, index) => {
            return (
              <CommandItem
                key={index}
                onSelect={() => handleSuggestionClick(suggestion)}
              >
                {suggestion.placePrediction?.text.text}
              </CommandItem>
            )
          })}
        </CommandList>
      </Command>
    </>
  )
}
