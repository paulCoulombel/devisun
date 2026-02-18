// cspell: word geotiff geokeys proj4
import { downloadGeoTIFF } from '@/API/google/geoTiff'
import { getSurfaceInformation } from '@/API/google/surfaceInformation'

export const getSurfaceInformationHandler = async ({
  input: { location },
}: {
  input: { location: { lat: number; lng: number } }
}) => {
  // https://developers.google.com/maps/documentation/solar/reference/rest/v1/dataLayers/get
  const surfaceInformation = await getSurfaceInformation({ location })
  const [rgb, annualFlux] = await Promise.all([
    downloadGeoTIFF(surfaceInformation.data.rgbUrl),
    downloadGeoTIFF(surfaceInformation.data.annualFluxUrl),
  ])
  return {
    rgb,
    annualFlux,
  }
}
