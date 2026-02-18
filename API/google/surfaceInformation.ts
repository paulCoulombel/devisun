import { fetchWithRetry } from '../fetchWithRetry'
import { Tuple } from '@/type-helpers'

type GetSurfaceInformationResponse = {
  imageryDate: { year: number; month: number; day: number }
  imageryProcessedDate: { year: number; month: number; day: number }
  dsmUrl: string
  rgbUrl: string
  maskUrl: string
  annualFluxUrl: string
  monthlyFluxUrl: string
  hourlyShadeUrls: Tuple<12, string>
  imageryQuality: 'LOW' | 'MEDIUM' | 'HIGH'
}

export const getSurfaceInformation = async ({
  location,
}: {
  location: { lat: number; lng: number }
}) => {
  const args = {
    'location.latitude': location.lat.toFixed(5),
    'location.longitude': location.lng.toFixed(5),
    radius_meters: '30',
    required_quality: 'LOW',
  }
  const params = new URLSearchParams({
    ...args,
    key: process.env.NEXT_PUBLIC_GOOGLE_SOLAR_API!,
  })
  // https://developers.google.com/maps/documentation/solar/reference/rest/v1/dataLayers/get
  return await fetchWithRetry<GetSurfaceInformationResponse>(
    `https://solar.googleapis.com/v1/dataLayers:get?${params}`,
  )
}

/*
Function to find the closest surface/building information. Can have surface slope, dimensions, panel placement, etc.
Currently not used because there is not enough buildings data, but kept for potential future use.
*/

// export const findSurfaceHandler = async ({
//   input: { location },
// }: {
//   input: { location: { lat: number; lng: number } }
// }) => {
//   const args = {
//     'location.latitude': location.lat.toFixed(5),
//     'location.longitude': location.lng.toFixed(5),
//   }
//   const params = new URLSearchParams({
//     ...args,
//     key: process.env.NEXT_PUBLIC_GOOGLE_SOLAR_API!,
//   })
//   // https://developers.google.com/maps/documentation/solar/reference/rest/v1/buildingInsights/findClosest
//   return fetch(
//     `https://solar.googleapis.com/v1/buildingInsights:findClosest?${params}`,
//   ).then(async (response) => {
//     const content = await response.json()
//     if (response.status != 200) {
//       console.error('findClosestBuilding\n', content)
//       throw content
//     }
//     return content
//   })
// }
