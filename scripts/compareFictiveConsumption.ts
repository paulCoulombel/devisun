import { readFile } from 'fs/promises'
// cspell:disable

type Day = { date: string; consumption: number[] }

async function readJson<T = unknown>(filePath: string): Promise<T> {
  const raw = await readFile(filePath, 'utf-8')
  try {
    return JSON.parse(raw) as T
  } catch (e) {
    throw new Error(`JSON invalide dans ${filePath}: ${(e as Error).message}`)
  }
}

async function main() {
  const [
    filePathB = 'scripts/long.json',
    filePathA = 'scripts/court.json',
    filePathC = 'scripts/moyen.json',
  ] = process.argv.slice(2)

  const courteUtilisation = await readJson<Day[]>(filePathA)
  const moyenneUtilisation = await readJson<Day[]>(filePathC)
  const longueUtilisation = await readJson<Day[]>(filePathB)

  const meanCourteUtilisation =
    courteUtilisation.reduce(
      (acc: number, day: Day) =>
        acc +
        day.consumption.reduce((dayAcc, value) => dayAcc + value, 0) /
          day.consumption.length,
      0,
    ) / courteUtilisation.length
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
