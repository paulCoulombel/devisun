import { PrismaClient } from '@prisma/client'
import { gunzipSync } from 'zlib'

//cspell:disable
const prisma = new PrismaClient({
  datasourceUrl: process.env.PROD_DATABASE_URL,
})

const USAGE_POINT_ID = '14426627997067'

/** Function to execute on the decompressed consumption data */
function executeOnData(
  hourlyConsumption: { date: Date; consumption: number[] }[],
) {}

async function main() {
  const row = await prisma.guest.findUnique({
    where: { usagePointId: USAGE_POINT_ID },
    select: { hourlyConsumption: true },
  })

  if (!row) {
    throw new Error('Pas de guest avec ce usagePointId : ' + USAGE_POINT_ID)
  }
  if (!row.hourlyConsumption) {
    throw new Error('Aucune donnée de consommation trouvée')
  }

  const compressed = row.hourlyConsumption
  const decompressedBuffer = gunzipSync(compressed)
  const decompressedJson = decompressedBuffer.toString('utf8')
  const hourlyConsumption = JSON.parse(decompressedJson)
  executeOnData(hourlyConsumption)
}

main().finally(() => prisma.$disconnect())
