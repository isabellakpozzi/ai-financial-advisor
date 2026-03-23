import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateCompletion } from '@/lib/grok'
import { getIndexQuotes, getMarketNews } from '@/lib/market-data'
import { getMarketSummaryPrompt, getHeadlinePrompt } from '@/lib/prompts'
import { format } from 'date-fns'

// This endpoint is called by cron (node-cron in dev, Vercel cron in prod)
// Vercel crons use GET with the x-vercel-cron-secret header.
// The dev script uses POST with an Authorization: Bearer header.
function isAuthorized(req: Request): boolean {
  const cronSecret = process.env.CRON_SECRET

  // Vercel cron sends the secret in x-vercel-cron-secret
  const vercelHeader = req.headers.get('x-vercel-cron-secret')
  if (vercelHeader && vercelHeader === cronSecret) return true

  // Dev script sends Authorization: Bearer <secret>
  const authHeader = req.headers.get('authorization')
  if (authHeader === `Bearer ${cronSecret}`) return true

  return false
}

async function handleSnapshot(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const today = format(new Date(), 'yyyy-MM-dd')
  const hour = new Date().getHours()
  const timeSlot = hour < 14 ? 'morning' : 'afternoon'

  const [quotes, news] = await Promise.all([getIndexQuotes(), getMarketNews()])

  const marketDataText = quotes
    .map(
      (q) =>
        `${q.name}: $${q.price.toFixed(2)}, ${q.changePercent >= 0 ? '+' : ''}${q.changePercent.toFixed(2)}%`
    )
    .join('\n')

  const [aiSummary, aiSummaryIntermediate] = await Promise.all([
    generateCompletion(
      getMarketSummaryPrompt('beginner'),
      `Market data:\n${marketDataText}`,
      { cacheKey: `snapshot-beginner-${today}-${timeSlot}`, cacheTtlHours: 8 }
    ),
    generateCompletion(
      getMarketSummaryPrompt('intermediate'),
      `Market data:\n${marketDataText}`,
      { cacheKey: `snapshot-intermediate-${today}-${timeSlot}`, cacheTtlHours: 8 }
    ),
  ])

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

  await prisma.marketSnapshot.upsert({
    where: { date_timeSlot: { date: today, timeSlot } },
    create: {
      date: today,
      timeSlot,
      rawData: JSON.stringify(quotes),
      aiSummary,
      aiSummaryIntermediate,
      headlines: { create: headlineData },
    },
    update: {
      rawData: JSON.stringify(quotes),
      aiSummary,
      aiSummaryIntermediate,
    },
  })

  return NextResponse.json({ ok: true, date: today, timeSlot })
}

// GET: used by Vercel cron jobs
export async function GET(req: Request) {
  return handleSnapshot(req)
}

// POST: used by the dev node-cron script
export async function POST(req: Request) {
  return handleSnapshot(req)
}
