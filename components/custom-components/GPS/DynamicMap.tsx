'use client'
import { Button } from '@/components/ui/button'
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaTitle,
  CredenzaTrigger,
} from '@/components/ui/credenza'
import { customRoundFloat } from '@/lib/utils/formatters'
import {
  AdvancedMarker,
  APIProvider,
  ControlPosition,
  Map,
  MapControl,
  Pin,
} from '@vis.gl/react-google-maps'
import { MapPin } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { AutocompleteCustom } from './AutocompleteCustom'
import AutocompleteResult from './AutocompleteResult'

interface AutocompleteControlProps {
  controlPosition: ControlPosition
  onPlaceSelect: (place: google.maps.places.Place | null) => void
}

const AutocompleteControl = ({
  controlPosition,
  onPlaceSelect,
}: AutocompleteControlProps) => {
  return (
    <MapControl position={controlPosition}>
      <AutocompleteCustom onPlaceSelect={onPlaceSelect} />
    </MapControl>
  )
}

interface DynamicMapProps {
  defaultMarkerPosition: google.maps.LatLngLiteral
  markerPosition: google.maps.LatLngLiteral | null
  setMarkerPosition: (coordinates: google.maps.LatLngLiteral | null) => void
  getSurfacesInformation: (position: google.maps.LatLngLiteral) => void
  triggerId?: string
}

export const DynamicMap = ({
  defaultMarkerPosition,
  markerPosition,
  setMarkerPosition,
  getSurfacesInformation,
  triggerId = 'dynamic-map-trigger',
}: DynamicMapProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const t = useTranslations('users.gps')
  const [selectedPlace, setSelectedPlace] =
    useState<google.maps.places.Place | null>(null)

  const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const latitude = e.latLng.lat()
      const longitude = e.latLng.lng()
      const newPosition = { lat: latitude, lng: longitude }
      setMarkerPosition(newPosition)
    }
  }

  return (
    <Credenza open={isOpen} onOpenChange={setIsOpen}>
      <CredenzaTrigger asChild>
        <div className="flex w-full flex-col md:w-1/2">
          <span className="text-lg font-medium">
            {t('installation_position')}
          </span>
          {!markerPosition ? (
            <Button
              id={triggerId}
              type="button"
              onClick={() => {
                setMarkerPosition(defaultMarkerPosition)
              }}
              className="overflow-hidden text-wrap"
            >
              {t('choose_future_installation_position')}
            </Button>
          ) : (
            <div
              className="flex h-10 w-full cursor-pointer items-center justify-between overflow-hidden rounded-md border border-input pl-6"
              onClick={() => setIsOpen(true)}
              tabIndex={0}
            >
              {customRoundFloat(markerPosition.lat, 4).toString() +
                ', ' +
                customRoundFloat(markerPosition.lng, 4).toString()}
              <MapPin className="h-8 w-8 cursor-pointer text-primary" />
            </div>
          )}
        </div>
      </CredenzaTrigger>
      <CredenzaContent>
        <CredenzaTitle>
          {t('choose_future_installation_position')}
        </CredenzaTitle>
        <CredenzaDescription>{''}</CredenzaDescription>
        {/* Empty description to avoid console warnings */}
        <APIProvider
          apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string}
        >
          <Map
            data-vaul-no-drag
            className="h-[400px] w-full"
            defaultZoom={20}
            defaultCenter={defaultMarkerPosition}
            mapId={'b8167c6cfcd30002b156877b'}
            mapTypeId={'satellite'}
            streetViewControl={false}
            zoomControl={true}
            mapTypeControl={false}
            cameraControl={false}
            rotateControl={false}
            tilt={0}
            onContextmenu={(e: any) => {
              // Right click (=long press for mobile) will set the marker position to the clicked location
              if (e.detail.latLng) {
                setMarkerPosition(e.detail.latLng)
              }
            }}
            onDblclick={(e: any) => {
              // Double click will set the marker position to the clicked location
              if (e.detail.latLng) {
                setMarkerPosition(e.detail.latLng)
              }
            }}
          >
            <AutocompleteControl
              controlPosition={ControlPosition.TOP_LEFT}
              onPlaceSelect={setSelectedPlace}
            />
            <AutocompleteResult
              onDragEnd={handleMarkerDragEnd}
              setMarkerPosition={setMarkerPosition}
              place={selectedPlace}
            />
            {/* Default marker when no place is selected */}
            {!selectedPlace && (
              <AdvancedMarker
                position={markerPosition || defaultMarkerPosition}
                onDragEnd={handleMarkerDragEnd}
              >
                <Pin />
              </AdvancedMarker>
            )}
          </Map>
        </APIProvider>
        <CredenzaFooter>
          <Button
            type="button"
            onClick={() => {
              setIsOpen(false)
              getSurfacesInformation(markerPosition!)
            }}
          >
            {t('validate')}
          </Button>
          <Button
            type="button"
            onClick={() => {
              setIsOpen(false)
              setMarkerPosition(null)
            }}
          >
            {t('cancel')}
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  )
}
