import { TRPCError } from '@trpc/server'
import axios from 'axios'
import { eachHourOfInterval } from 'date-fns'
import {
  PvgisData,
  PvgisResponse,
  PvgisResponseSchema,
  fetchPvgisDataInputType,
} from './schema'

export const fetchPvgisData = async ({
  input: { longitude, latitude, slope, power, loss, pvTechChoice, aspect },
}: {
  input: fetchPvgisDataInputType
}): Promise<PvgisData | undefined> => {
  try {
    // API call to pvgis, to get the hourly production of a PV the future
    // PV system (for a year)
    const pvgisResponse = await axios.get<PvgisResponse | undefined>(
      'https://re.jrc.ec.europa.eu/api/v5_3/seriescalc',
      {
        params: {
          //cspell:disable
          tool_name: 'PVcalc',
          usehorizon: 1,
          fixed: 0,
          angle: slope,
          aspect,
          systemcost: 'euro',
          interest: 0,
          lifetime: 25,
          lat: latitude,
          lon: longitude,
          peakpower: power,
          startyear: 2023,
          endyear: 2023,
          pvcalculation: 1,
          pvtechchoice: pvTechChoice,
          loss,
          outputformat: 'json',
          raddatabase: 'PVGIS-SARAH3',
          // cspell:enable
        },
      },
    )
    const validatedFieldsPvgisResponse =
      PvgisResponseSchema.safeParse(pvgisResponse)
    if (!validatedFieldsPvgisResponse.success) {
      console.error(validatedFieldsPvgisResponse.error)
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Invalid response from pvgis',
      })
    }

    // Need just the time and the power fields
    const pvgisData = validatedFieldsPvgisResponse.data.data.outputs.hourly.map(
      (data) => {
        return {
          time: data.time,
          hourlyPower: data.P,
        }
      },
    )
    return pvgisData
  } catch (error) {
    console.error(`Unexpected PVGIS Error : ${error}`)
    const defaultPvgisData: number[][] = JSON.parse(
      '[[0,0,0,0,0,0.01,0.05,0.15,0.25,0.32,0.35,0.32,0.28,0.2,0.12,0.05,0.01,0,0,0,0,0,0,0], [0,0,0,0,0.01,0.05,0.12,0.25,0.4,0.55,0.65,0.68,0.62,0.5,0.35,0.18,0.06,0.01,0,0,0,0,0,0], [0,0,0,0,0.02,0.08,0.2,0.45,0.7,0.9,1.0,1.05,1.0,0.85,0.65,0.4,0.2,0.06,0.01,0,0,0,0,0], [0,0,0,0,0.02,0.12,0.35,0.7,1.05,1.25,1.35,1.4,1.35,1.2,0.95,0.6,0.3,0.1,0.02,0,0,0,0,0], [0,0,0,0,0.02,0.15,0.4,0.85,1.25,1.5,1.6,1.65,1.6,1.45,1.15,0.75,0.4,0.12,0.02,0,0,0,0,0], [0,0,0,0,0.03,0.18,0.5,1.0,1.45,1.7,1.8,1.85,1.8,1.6,1.25,0.85,0.45,0.15,0.03,0,0,0,0,0],[0,0,0,0,0.03,0.18,0.55,1.05,1.55,1.8,1.9,1.95,1.9,1.7,1.35,0.9,0.5,0.18,0.03,0,0,0,0,0],[0,0,0,0,0.03,0.15,0.45,0.95,1.4,1.65,1.75,1.8,1.75,1.55,1.25,0.85,0.45,0.12,0.02,0,0,0,0,0], [0,0,0,0,0.02,0.12,0.35,0.75,1.15,1.35,1.4,1.45,1.4,1.25,0.95,0.6,0.3,0.1,0.02,0,0,0,0,0],[0,0,0,0,0.02,0.08,0.2,0.45,0.7,0.9,1.0,1.05,1.0,0.85,0.6,0.35,0.15,0.04,0.01,0,0,0,0,0],[0,0,0,0,0.01,0.04,0.1,0.25,0.4,0.5,0.55,0.57,0.52,0.4,0.25,0.12,0.04,0.01,0,0,0,0,0,0],[0,0,0,0,0,0.01,0.05,0.12,0.2,0.28,0.3,0.32,0.3,0.25,0.18,0.08,0.02,0,0,0,0,0,0,0]]',
    )
    const pvgisData: {
      time: string
      hourlyPower: number
    }[] = eachHourOfInterval({
      start: new Date('2023-01-01T00:00:00'),
      end: new Date('2023-12-31T23:00:00'),
    }).map((date) => {
      const month = date.getMonth()
      return {
        time: date.toISOString(),
        hourlyPower:
          (defaultPvgisData[month][date.getHours()] * power * 1000) / 3,
      }
    })
    return pvgisData
  }
}
