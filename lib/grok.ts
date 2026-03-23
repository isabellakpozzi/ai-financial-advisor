import { prisma } from './prisma'
import crypto from 'crypto'

// Detect provider from key prefix:
//   gsk_... → Groq (https://api.groq.com)
//   xai-... → xAI Grok (https://api.x.ai)
function getApiConfig(apiKey: string) {
  if (apiKey.startsWith('gsk_')) {
    return {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      model: 'llama-3.3-70b-versatile',
    }
  }
  return {
    url: 'https://api.x.ai/v1/chat/completions',
    model: 'grok-3-mini',
  }
}

interface GrokOptions {
  maxTokens?: number
  temperature?: number
  cacheKey?: string
  cacheTtlHours?: number
}

export async function generateCompletion(
  systemPrompt: string,
  userPrompt: string,
  options: GrokOptions = {}
): Promise<string> {
  const { maxTokens = 1000, temperature = 0.7, cacheTtlHours = 12 } = options

  // Build cache key
  const rawKey = options.cacheKey ?? `${systemPrompt}||${userPrompt}`
  const cacheKey = crypto.createHash('sha256').update(rawKey).digest('hex')

  // Check cache
  const cached = await prisma.aiCache.findFirst({
    where: { cacheKey, expiresAt: { gt: new Date() } },
  })
  if (cached) return cached.response

  const apiKey = process.env.GROK_API_KEY
  if (!apiKey) {
    throw new Error('GROK_API_KEY not configured')
  }

  const { url: apiUrl, model } = getApiConfig(apiKey)

  let lastError: Error | null = null
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (attempt > 0) {
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 1000))
      }

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: maxTokens,
          temperature,
        }),
      })

      if (!res.ok) {
        const err = await res.text()
        throw new Error(`Grok API error ${res.status}: ${err}`)
      }

      const data = await res.json()
      const response = data.choices?.[0]?.message?.content ?? ''

      // Store in cache
      const expiresAt = new Date(Date.now() + cacheTtlHours * 60 * 60 * 1000)
      await prisma.aiCache.upsert({
        where: { cacheKey },
        create: { cacheKey, response, expiresAt },
        update: { response, expiresAt },
      })

      return response
    } catch (err) {
      lastError = err as Error
    }
  }

  throw lastError ?? new Error('Grok API failed after retries')
}

export async function generateJson<T>(
  systemPrompt: string,
  userPrompt: string,
  options: GrokOptions = {}
): Promise<T> {
  const text = await generateCompletion(systemPrompt, userPrompt, {
    ...options,
    temperature: 0.3,
  })
  // Extract JSON from response (may be wrapped in markdown code blocks)
  const jsonMatch = text.match(/```json\n?([\s\S]*?)```/) ||
    text.match(/```\n?([\s\S]*?)```/) ||
    [null, text]
  const jsonStr = jsonMatch[1] ?? text
  return JSON.parse(jsonStr.trim()) as T
}
