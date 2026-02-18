import { FormInput } from '@/components/custom-components/forms/form-input'
import { FormInputWithSuggestions } from '@/components/custom-components/forms/form-input-with-suggestions'
import FormWarning from '@/components/custom-components/forms/form-warning'
import { DynamicMap } from '@/components/custom-components/GPS/DynamicMap'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FormDescription, FormField, FormLabel } from '@/components/ui/form'
import { trpc } from '@/server/client'
import { User } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'

export type CustomerFormSectionProps = {
  installationGeoCoordinates: google.maps.LatLngLiteral | null
  setInstallationGeoCoordinates: (
    position: google.maps.LatLngLiteral | null,
  ) => void
  getSurfacesInformation: (position: google.maps.LatLngLiteral) => void
}

export function CustomerFormSection({
  installationGeoCoordinates,
  setInstallationGeoCoordinates,
  getSurfacesInformation,
}: CustomerFormSectionProps) {
  const form = useFormContext()
  const { data: guestList } = trpc.guest.getGuestList.useQuery()
  const [defaultPosition, setDefaultPosition] =
    useState<google.maps.LatLngLiteral>({
      lat: 48.866667,
      lng: 2.333333,
    })

  // Get user location for default marker position
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setDefaultPosition({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        () => {
          // Keep the default position (Paris) if geolocation fails
        },
      )
    }
  }, [])

  const selectedUsagePointId = useWatch({
    control: form.control,
    name: 'usagePointId',
  })
  const selectedGuest = guestList?.find(
    (guest) => guest.usagePointId === selectedUsagePointId,
  )
  useEffect(() => {
    // set values in the form based on the selected guest
    // Do it in a UseEffect to avoid change values form during rendering (console warning)
    if (selectedGuest) {
      form.setValue(
        'individualElectricityPrice.contractType',
        selectedGuest.individualElectricityPrice.contractType,
      )
      if (
        selectedGuest.individualElectricityPrice.contractType === 'OffPeaks' ||
        selectedGuest.individualElectricityPrice.contractType ===
          'OffPeaks2Seasons'
      ) {
        form.setValue(
          'individualElectricityPrice.offPeakSlots',
          selectedGuest.individualElectricityPrice.offPeakSlots,
        )
      }
      if (
        selectedGuest.individualElectricityPrice.contractType ===
          'NoDifferentiation' &&
        selectedGuest.individualElectricityPrice.price
      ) {
        form.setValue(
          'individualElectricityPrice.price',
          selectedGuest.individualElectricityPrice.price,
        )
      } else if (
        selectedGuest.individualElectricityPrice.contractType === 'OffPeaks' &&
        selectedGuest.individualElectricityPrice.price
      ) {
        form.setValue(
          'individualElectricityPrice.price.HP',
          selectedGuest.individualElectricityPrice.price.HP,
        )
        form.setValue(
          'individualElectricityPrice.price.HC',
          selectedGuest.individualElectricityPrice.price.HC,
        )
        form.setValue(
          'individualElectricityPrice.offPeakSlots',
          selectedGuest.individualElectricityPrice.offPeakSlots,
        )
      } else if (
        selectedGuest.individualElectricityPrice.contractType ===
          'OffPeaks2Seasons' &&
        selectedGuest.individualElectricityPrice.price
      ) {
        form.setValue(
          'individualElectricityPrice.price.HPH',
          selectedGuest.individualElectricityPrice.price.HPH,
        )
        form.setValue(
          'individualElectricityPrice.price.HCH',
          selectedGuest.individualElectricityPrice.price.HCH,
        )
        form.setValue(
          'individualElectricityPrice.price.HPB',
          selectedGuest.individualElectricityPrice.price.HPB,
        )
        form.setValue(
          'individualElectricityPrice.price.HCB',
          selectedGuest.individualElectricityPrice.price.HCB,
        )
        form.setValue(
          'individualElectricityPrice.offPeakSlots',
          selectedGuest.individualElectricityPrice.offPeakSlots,
        )
      }
    }
  }, [selectedGuest])
  const customerT = useTranslations('users.quick_quote.customer')
  return (
    <Card className="bg-transparent">
      <CardHeader className="relative flex flex-row items-center justify-center gap-2 border-b-2 bg-card">
        <User className="h-8 w-8" />
        <CardTitle className="!mt-0">{customerT('customer')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        <div className="flex flex-col items-center gap-6">
          <FormField
            name={'usagePointId'}
            control={form.control}
            render={({ field }) => (
              <FormInputWithSuggestions
                field={{
                  ...field,
                  value: field.value ?? '',
                }}
                inputPlaceholder={customerT('enter_usage_point_id')}
                commandInput={{
                  placeholder: customerT('filter_by_customer_name'),
                }}
                className="w-full md:w-1/2"
                label={customerT('usage_point_id')}
                suggestions={
                  guestList?.map((guest) => ({
                    label: (guest.firstName || '') + ' ' + guest.lastName,
                    value: guest.usagePointId,
                  })) || []
                }
              />
            )}
          />
          {selectedUsagePointId && selectedGuest ? (
            <>
              <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
                {(selectedGuest.firstName || selectedGuest.lastName) && (
                  <span>
                    {customerT('customer_name') +
                      ' : ' +
                      (selectedGuest.firstName || '') +
                      ' ' +
                      selectedGuest.lastName}
                  </span>
                )}
                {selectedGuest.phone && (
                  <span>
                    {customerT('phone') + ' : ' + selectedGuest.phone}
                  </span>
                )}
                {selectedGuest.email && (
                  <span>{customerT('mail') + ' : ' + selectedGuest.email}</span>
                )}
                {
                  <span>
                    {customerT('address') +
                      ' : ' +
                      selectedGuest.streetAddress +
                      ', ' +
                      selectedGuest.city +
                      ', ' +
                      selectedGuest.postalCode}
                  </span>
                }
              </div>
              <div className="mb-8 mt-6 w-full rounded-sm border border-gray-400 p-4">
                {selectedGuest.individualElectricityPrice.contractType ===
                  'NoDifferentiation' && (
                  <FormField
                    name="individualElectricityPrice.price"
                    control={form.control}
                    render={({ field }) => (
                      <FormInput
                        label={customerT(
                          'electricity_price_no_temporal_differentiation',
                        )}
                        description={customerT('electricity_price_description')}
                        placeholder="0.25"
                        field={{
                          ...field,
                          value: field.value ?? '',
                        }}
                        type="number"
                        onWheel={(e) => e.currentTarget.blur()}
                      />
                    )}
                  />
                )}
                {selectedGuest.individualElectricityPrice.contractType ===
                  'OffPeaks' && (
                  <>
                    <FormLabel className="text-lg">
                      {customerT('electricity_price_off_peak')}
                    </FormLabel>
                    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
                      <FormField
                        name="individualElectricityPrice.price.HP"
                        control={form.control}
                        render={({ field }) => (
                          <FormInput
                            label={customerT('peak_time')}
                            className="mt-5"
                            placeholder="0.28"
                            field={{
                              ...field,
                              value: field.value ?? '',
                            }}
                            labelClassName="text-sm"
                            type="number"
                            onWheel={(e) => e.currentTarget.blur()}
                          />
                        )}
                      />
                      <FormField
                        name="individualElectricityPrice.price.HC"
                        control={form.control}
                        render={({ field }) => (
                          <FormInput
                            label={customerT('off_peak_time')}
                            className="mt-5"
                            labelClassName="text-sm"
                            placeholder="0.15"
                            field={{
                              ...field,
                              value: field.value ?? '',
                            }}
                            type="number"
                            onWheel={(e) => e.currentTarget.blur()}
                          />
                        )}
                      />
                      <FormDescription className="lg:col-span-2 lg:justify-self-center">
                        {customerT('electricity_price_description')}
                      </FormDescription>
                    </div>
                  </>
                )}
                {selectedGuest.individualElectricityPrice.contractType ===
                  'OffPeaks2Seasons' && (
                  <>
                    <FormLabel className="text-lg">
                      {customerT('electricity_price_off_peak_2_seasons')}
                    </FormLabel>
                    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
                      <FormField
                        name="individualElectricityPrice.price.HPH"
                        control={form.control}
                        render={({ field }) => (
                          <FormInput
                            label={customerT('peak_time_winter')}
                            className="mt-5"
                            labelClassName="text-sm"
                            placeholder="0.28"
                            field={{
                              ...field,
                              value: field.value ?? '',
                            }}
                            type="number"
                            onWheel={(e) => e.currentTarget.blur()}
                          />
                        )}
                      />
                      <FormField
                        name="individualElectricityPrice.price.HCH"
                        control={form.control}
                        render={({ field }) => (
                          <FormInput
                            label={customerT('off_peak_time_winter')}
                            className="mt-5"
                            labelClassName="text-sm"
                            placeholder="0.15"
                            field={{
                              ...field,
                              value: field.value ?? '',
                            }}
                            type="number"
                            onWheel={(e) => e.currentTarget.blur()}
                          />
                        )}
                      />
                      <FormField
                        name="individualElectricityPrice.price.HPB"
                        control={form.control}
                        render={({ field }) => (
                          <FormInput
                            label={customerT('peak_time_summer')}
                            className="mt-5"
                            labelClassName="text-sm"
                            placeholder="0.23"
                            field={{
                              ...field,
                              value: field.value ?? '',
                            }}
                            type="number"
                            onWheel={(e) => e.currentTarget.blur()}
                          />
                        )}
                      />
                      <FormField
                        name="individualElectricityPrice.price.HCB"
                        control={form.control}
                        render={({ field }) => (
                          <FormInput
                            label={customerT('off_peak_time_summer')}
                            className="mt-5"
                            labelClassName="text-sm"
                            placeholder="0.12"
                            field={{
                              ...field,
                              value: field.value ?? '',
                            }}
                            type="number"
                            onWheel={(e) => e.currentTarget.blur()}
                          />
                        )}
                      />
                      <FormDescription className="lg:col-span-2 lg:justify-self-center">
                        {customerT('electricity_price_description')}
                      </FormDescription>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            selectedUsagePointId && (
              <FormWarning
                message={customerT('unknown_usage_point_id')}
                className="text-center"
              />
            )
          )}
          <DynamicMap
            markerPosition={installationGeoCoordinates}
            defaultMarkerPosition={defaultPosition}
            setMarkerPosition={setInstallationGeoCoordinates}
            triggerId="installation-map-trigger"
            getSurfacesInformation={getSurfacesInformation}
          />
        </div>
      </CardContent>
    </Card>
  )
}
