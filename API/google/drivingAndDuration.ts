export async function getDrivingDurationAndDistance(
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number },
): Promise<{ drivingDistanceInKm: number; drivingTimeInMinutes: number }> {
  const axios = require('axios')
  const apiKey = process.env.GOOGLE_MAPS_API_KEY_Distance_Time_Route
  if (!apiKey) {
    throw new Error(
      'Error: GOOGLE_MAPS_API_KEY_Distance_Time_Route apiKey is undefined',
    )
  }
  const destinations =
    destination.latitude.toString() + ',' + destination.longitude.toString()
  const origins = origin.latitude.toString() + ',' + origin.longitude.toString()
  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${origins}&destinations=${destinations}&key=${apiKey}`
  const { data } = await axios.get(url).catch((error: any) => {
    console.error('Error fetching driving duration and distance:', error)
    throw new Error('Failed to fetch driving duration and distance')
  })
  if (data.status !== 'OK') {
    console.error('Error in Google Maps API response:', data.status)
    throw new Error('Google Maps API returned an error status')
  }
  const drivingTimeInMinutes = data.rows[0].elements[0].duration.value / 60
  const drivingDistanceInKm = data.rows[0].elements[0].distance.value / 1000
  return { drivingDistanceInKm, drivingTimeInMinutes }
}
