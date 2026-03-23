import { PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'

function createPrisma() {
  // DATABASE_URL from .env is "file:./dev.db"
  // Prisma migrations put the DB in prisma/dev.db
  const rawUrl = process.env.DATABASE_URL ?? 'file:./dev.db'
  // Normalize: redirect the default path to where Prisma actually created it
  const url = rawUrl === 'file:./dev.db' ? 'file:./prisma/dev.db' : rawUrl

  // PrismaLibSql is a factory in Prisma 7 — pass config directly
  const adapter = new PrismaLibSql({ url })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new PrismaClient({ adapter } as any)
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? createPrisma()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
