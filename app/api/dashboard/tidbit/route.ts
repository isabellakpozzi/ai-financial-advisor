import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateJson } from '@/lib/grok'
import { getTidbitPrompt } from '@/lib/prompts'
import { format } from 'date-fns'

interface TidbitData {
  term: string
  definition: string
  example: string
  whyItMatters: string
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const profile = await prisma.userProfile.findUnique({ where: { userId } })
  const knowledgeLevel = profile?.knowledgeLevel ?? 'beginner'
  const today = format(new Date(), 'yyyy-MM-dd')

  // Check for today's tidbit
  let tidbit = await prisma.dailyTidbit.findUnique({
    where: { date_userId: { date: today, userId } },
  })

  if (!tidbit) {
    // Get previously shown terms to avoid repeats
    const prevTerms = await prisma.dailyTidbit.findMany({
      where: { userId },
      select: { term: true },
      orderBy: { createdAt: 'desc' },
      take: 30,
    })
    const termList = prevTerms.map((t) => t.term).join(', ')

    const systemPrompt = getTidbitPrompt(knowledgeLevel)
    const userPrompt = termList
      ? `Previously covered terms (do NOT repeat these): ${termList}. Generate a NEW term.`
      : 'Generate a financial term of the day.'

    let data: TidbitData
    try {
      data = await generateJson<TidbitData>(systemPrompt, userPrompt, {
        cacheKey: `tidbit-${userId}-${today}`,
        cacheTtlHours: 24,
      })
    } catch {
      data = {
        term: 'Index Fund',
        definition: 'A type of investment that tracks a market index like the S&P 500, holding a small piece of many companies at once.',
        example: 'Instead of buying just Apple stock, an S&P 500 index fund buys a tiny piece of all 500 companies in the index.',
        whyItMatters: 'Index funds are one of the easiest, low-cost ways to start investing for long-term growth.',
      }
    }

    tidbit = await prisma.dailyTidbit.create({
      data: {
        date: today,
        userId,
        term: data.term,
        definition: data.definition,
        example: data.example,
        whyItMatters: data.whyItMatters,
      },
    })
  }

  return NextResponse.json(tidbit)
}
