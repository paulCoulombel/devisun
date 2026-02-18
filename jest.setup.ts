import dotenv from 'dotenv'
dotenv.config({ path: '.env.test' })

import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'
import { deleteSeedTest } from './prisma/seed.test'

const prisma = new PrismaClient({
  log: ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  transactionOptions: {
    maxWait: 10_000,
    timeout: 30_000,
  },
})
beforeAll(async () => {
  execSync('npx prisma push', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
  })
})

afterAll(async () => {
  await deleteSeedTest()
  await prisma.$disconnect()
})
