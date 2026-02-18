// Load a new guest into the system with dataConsoElec csv file
// cspell: disable
import { parse } from 'csv-parse'
import { eachHourOfInterval, setMinutes, subYears } from 'date-fns'
import fs from 'fs'

interface CdcRow {
  usagePointId: string
  units: string
  date: Date
  value: string
  intervalType: 'PT15M' | 'PT30M' | 'PT60M'
}

async function readCdcCsv(filePath: string): Promise<CdcRow[]> {
  return new Promise((resolve, reject) => {
    const results: CdcRow[] = []
    fs.createReadStream(filePath)
      .pipe(parse({ columns: true, trim: true, delimiter: ';' }))
      .on('data', (row: any) => {
        if (
          subYears(new Date(row['Date de fin']), 1) < new Date(row['Horodate'])
        ) {
          results.push({
            usagePointId: row['Identifiant PRM'],
            units: row['Unité'],
            date: new Date(row['Horodate']),
            value: row['Valeur'],
            intervalType: row['Pas'],
          })
        }
      })
      .on('end', () => {
        resolve(results)
      })
      .on('error', (error) => {
        reject(error)
      })
  })
}

async function displayMissingData(filePath: string) {
  const csvData = await readCdcCsv(filePath)
  // Pour récupérer tous les usagePointId différents :
  const usagePointIdInCsv = Array.from(
    new Set(csvData.map((row) => row.usagePointId)),
  )
  usagePointIdInCsv.forEach((id) => {
    let totalMissingHoursCount = 0
    const localCsvData = csvData.filter((row) => row.usagePointId === id)
    const endDate = setMinutes(
      new Date(localCsvData[localCsvData.length - 1].date),
      0,
    )
    const missingHourlyData = eachHourOfInterval({
      start: subYears(endDate, 1),
      end: endDate,
    })
      .map((date) => {
        const rowIndex = localCsvData.findIndex(
          (c) => c.date.getTime() === date.getTime(),
        )

        if (rowIndex !== -1) {
          return
        }
        // Date is missing, look forward for the next available day
        totalMissingHoursCount++
        return date
      })
      .filter((c) => !!c) // Remove undefined entries
  })
}

;(async () => {
  await displayMissingData('cdc.csv')
})()
