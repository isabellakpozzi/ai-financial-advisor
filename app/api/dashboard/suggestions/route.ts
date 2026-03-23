import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateJson } from '@/lib/grok'
import { getSuggestionsPrompt } from '@/lib/prompts'
import { format } from 'date-fns'

interface SuggestionData {
  title: string
  description: string
  category: string
  priority: string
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

  const today = format(new Date(), 'yyyy-MM-dd')

  // Return today's suggestions if they exist
  const existing = await prisma.suggestion.findMany({
    where: { userId, date: today, dismissed: false },
    orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
  })

  if (existing.length > 0) {
    return NextResponse.json(existing)
  }

  // Generate new suggestions
  const profileContext = {
    ageRange: profile.ageRange,
    knowledgeLevel: profile.knowledgeLevel,
    lifeStage: profile.lifeStage,
    monthlyInvestable: profile.monthlyInvestable,
    goals: JSON.parse(profile.goals),
    riskTolerance: profile.riskTolerance,
  }

  const systemPrompt = getSuggestionsPrompt(profile.knowledgeLevel)
  const userPrompt = `User profile: ${JSON.stringify(profileContext, null, 2)}\n\nProvide 3 actionable suggestions tailored to this profile.`

  let suggestions: SuggestionData[]
  try {
    suggestions = await generateJson<SuggestionData[]>(systemPrompt, userPrompt, {
      cacheKey: `suggestions-${userId}-${today}`,
      cacheTtlHours: 24,
    })
  } catch {
    suggestions = [
      {
        title: 'Build a 3-month emergency fund first',
        description: 'Before investing, aim to save 3 months of living expenses in a high-yield savings account. This safety net prevents you from selling investments during emergencies.',
        category: 'savings',
        priority: 'high',
      },
      {
        title: 'Learn about index fund investing',
        description: 'Index funds like VOO or VTI track the entire stock market at very low cost. They are one of the most recommended beginner investments by financial experts.',
        category: 'education',
        priority: 'medium',
      },
      {
        title: 'Explore opening a Roth IRA',
        description: 'A Roth IRA lets your money grow tax-free. If you have earned income, you can contribute up to $7,000/year and withdraw it tax-free in retirement.',
        category: 'action_item',
        priority: 'medium',
      },
    ]
  }

  const created = await prisma.suggestion.createMany({
    data: suggestions.map((s) => ({
      userId,
      date: today,
      title: s.title,
      description: s.description,
      category: s.category ?? 'education',
      priority: s.priority ?? 'medium',
    })),
  })

  const newSuggestions = await prisma.suggestion.findMany({
    where: { userId, date: today, dismissed: false },
  })

  return NextResponse.json(newSuggestions)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const { id, action } = await req.json()

  const suggestion = await prisma.suggestion.findFirst({ where: { id, userId } })
  if (!suggestion) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const updated = await prisma.suggestion.update({
    where: { id },
    data: action === 'save' ? { saved: true } : { dismissed: true },
  })

  return NextResponse.json(updated)
}
