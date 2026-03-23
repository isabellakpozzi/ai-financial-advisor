import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  try {
    const body = await req.json()
    const { ageRange, knowledgeLevel, lifeStage, monthlyInvestable, goals, riskTolerance } = body

    const profile = await prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        ageRange,
        knowledgeLevel,
        lifeStage,
        monthlyInvestable,
        goals: JSON.stringify(goals),
        riskTolerance,
      },
      update: {
        ageRange,
        knowledgeLevel,
        lifeStage,
        monthlyInvestable,
        goals: JSON.stringify(goals),
        riskTolerance,
      },
    })

    return NextResponse.json(profile)
  } catch (err) {
    console.error('Onboarding error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const profile = await prisma.userProfile.findUnique({ where: { userId } })
  if (!profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  }

  return NextResponse.json({ ...profile, goals: JSON.parse(profile.goals) })
}
