import { PrismaLibSql } from '@prisma/adapter-libsql'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const adapter = new PrismaLibSql({ url: 'file:./prisma/dev.db' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any)

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 12)

  const user = await prisma.user.upsert({
    where: { email: 'demo@finwise.app' },
    update: {},
    create: {
      email: 'demo@finwise.app',
      hashedPassword,
      profile: {
        create: {
          ageRange: '26–35',
          knowledgeLevel: 'beginner',
          lifeStage: 'early_career',
          monthlyInvestable: '$100-500',
          goals: JSON.stringify(['grow_wealth', 'retirement']),
          riskTolerance: 'moderate',
        },
      },
    },
  })

  console.log('✅ Demo user created:', user.email)
  console.log('   Password: password123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
