import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateCompletion } from '@/lib/grok'
import { getIndexQuotes, getMarketNews } from '@/lib/market-data'
import { getMarketSummaryPrompt, getHeadlinePrompt } from '@/lib/prompts'
import { format } from 'date-fns'

function getTimeSlot(): 'morning' | 'afternoon' {
  const hour = new Date().getHours()
  return hour < 14 ? 'morning' : 'afternoon'
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as { id: string }).id

  const profile = await prisma.userProfile.findUnique({ where: { userId } })
  const knowledgeLevel = profile?.knowledgeLevel ?? 'beginner'

  const today = format(new Date(), 'yyyy-MM-dd')
  const timeSlot = getTimeSlot()

  // Check for existing snapshot
  let snapshot = await prisma.marketSnapshot.findUnique({
    where: { date_timeSlot: { date: today, timeSlot } },
    include: { headlines: true },
  })

  if (!snapshot) {
    // Generate new snapshot
    const [quotes, news] = await Promise.all([getIndexQuotes(), getMarketNews()])

    const marketDataText = quotes
      .map((q) => `${q.name} (${q.symbol}): $${q.price.toFixed(2)}, ${q.changePercent >= 0 ? '+' : ''}${q.changePercent.toFixed(2)}%`)
      .join('\n')

    let aiSummary = 'Market data temporarily unavailable. Check back soon.'
    let aiSummaryIntermediate: string | null = null

    try {
      const systemPrompt = getMarketSummaryPrompt('beginner')
      aiSummary = await generateCompletion(
        systemPrompt,
        `Here is today's market data:\n${marketDataText}\n\nPlease summarize this for beginners.`,
        { cacheKey: `snapshot-beginner-${today}-${timeSlot}`, cacheTtlHours: 8 }
      )

      const systemPromptInt = getMarketSummaryPrompt('intermediate')
      aiSummaryIntermediate = await generateCompletion(
        systemPromptInt,
        `Here is today's market data:\n${marketDataText}\n\nPlease summarize this for intermediate investors.`,
        { cacheKey: `snapshot-intermediate-${today}-${timeSlot}`, cacheTtlHours: 8 }
      )
    } catch (err) {
      console.error('AI summary error:', err)
    }

    // Process headlines
    const headlinePrompt = getHeadlinePrompt()
    const headlineData = await Promise.all(
      news.slice(0, 5).map(async (item) => {
        try {
          const response = await generateCompletion(
            headlinePrompt,
            `Headline: "${item.headline}"`,
            { cacheKey: `headline-${Buffer.from(item.headline).toString('base64').slice(0, 40)}`, cacheTtlHours: 24 }
          )
          const parsed = JSON.parse(
            response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
          )
          return {
            originalHeadline: item.headline,
            simplifiedHeadline: parsed.simplified ?? item.headline,
            explanation: parsed.explanation ?? '',
            url: item.url,
            source: item.source,
          }
        } catch {
          return {
            originalHeadline: item.headline,
            simplifiedHeadline: item.headline,
            explanation: item.summary,
            url: item.url,
            source: item.source,
          }
        }
      })
    )

    snapshot = await prisma.marketSnapshot.create({
      data: {
        date: today,
        timeSlot,
        rawData: JSON.stringify(quotes),
        aiSummary,
        aiSummaryIntermediate,
        headlines: { create: headlineData },
      },
      include: { headlines: true },
    })
  }

  const summaryToUse =
    knowledgeLevel === 'intermediate' && snapshot.aiSummaryIntermediate
      ? snapshot.aiSummaryIntermediate
      : snapshot.aiSummary

  return NextResponse.json({
    quotes: JSON.parse(snapshot.rawData),
    aiSummary: summaryToUse,
    headlines: snapshot.headlines,
    generatedAt: snapshot.createdAt,
  })
}
