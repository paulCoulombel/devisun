import { AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps'
import React, { useEffect } from 'react'

interface Props {
  place: google.maps.places.Place | null
  onDragEnd: (e: google.maps.MapMouseEvent) => void
  setMarkerPosition: (pos: google.maps.LatLngLiteral) => void
}

const AutocompleteResult = ({ place, onDragEnd, setMarkerPosition }: Props) => {
  const map = useMap()

  // adjust the viewport of the map when the place is changed
  useEffect(() => {
    if (!map || !place) return
    if (place.location) map.setCenter(place.location)
    map.setZoom(20)
    if (place.location)
      setMarkerPosition({
        lat: place.location.lat(),
        lng: place.location.lng(),
      })
  }, [map, place])

  if (!place) return null

  // add a marker for the selected place
  return (
    <AdvancedMarker position={place.location} onDragEnd={onDragEnd}>
      <Pin />
    </AdvancedMarker>
  )
}

export default React.memo(AutocompleteResult)
