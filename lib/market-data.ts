// Market data fetching service
// Uses Finnhub for quotes and news (free tier: 60 calls/min)

export interface IndexQuote {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
}

export interface NewsItem {
  headline: string
  summary: string
  url: string
  source: string
  datetime: number
}

const FINNHUB_KEY = process.env.FINNHUB_API_KEY

const INDEX_SYMBOLS = [
  { symbol: 'SPY', name: 'S&P 500' },
  { symbol: 'QQQ', name: 'NASDAQ' },
  { symbol: 'DIA', name: 'Dow Jones' },
]

async function fetchFinnhub(path: string): Promise<unknown> {
  const url = `https://finnhub.io/api/v1${path}&token=${FINNHUB_KEY}`
  const res = await fetch(url, { next: { revalidate: 0 } })
  if (!res.ok) throw new Error(`Finnhub error: ${res.status}`)
  return res.json()
}

export async function getIndexQuotes(): Promise<IndexQuote[]> {
  if (!FINNHUB_KEY) {
    // Return mock data for development
    return getMockQuotes()
  }

  const quotes = await Promise.all(
    INDEX_SYMBOLS.map(async ({ symbol, name }) => {
      try {
        const data = (await fetchFinnhub(`/quote?symbol=${symbol}`)) as {
          c: number
          d: number
          dp: number
        }
        return {
          symbol,
          name,
          price: data.c,
          change: data.d,
          changePercent: data.dp,
        }
      } catch {
        return { symbol, name, price: 0, change: 0, changePercent: 0 }
      }
    })
  )
  return quotes
}

export async function getMarketNews(): Promise<NewsItem[]> {
  if (!FINNHUB_KEY) {
    return getMockNews()
  }

  try {
    const data = (await fetchFinnhub(
      '/news?category=general'
    )) as NewsItem[]
    return data.slice(0, 8)
  } catch {
    return getMockNews()
  }
}

function getMockQuotes(): IndexQuote[] {
  return [
    { symbol: 'SPY', name: 'S&P 500', price: 5234.18, change: 23.45, changePercent: 0.45 },
    { symbol: 'QQQ', name: 'NASDAQ', price: 18456.32, change: -45.23, changePercent: -0.24 },
    { symbol: 'DIA', name: 'Dow Jones', price: 38756.0, change: 156.78, changePercent: 0.41 },
  ]
}

function getMockNews(): NewsItem[] {
  return [
    {
      headline: 'Federal Reserve Signals Potential Rate Cuts Later This Year',
      summary: 'Fed officials indicated they may lower interest rates if inflation continues to cool.',
      url: '#',
      source: 'Financial Times',
      datetime: Date.now() / 1000,
    },
    {
      headline: 'Tech Sector Leads Market Rally Amid Strong Earnings Reports',
      summary: 'Major technology companies beat analyst expectations, lifting broader market indices.',
      url: '#',
      source: 'Bloomberg',
      datetime: Date.now() / 1000,
    },
    {
      headline: 'Consumer Spending Remains Resilient Despite Economic Uncertainty',
      summary: 'Retail sales data shows Americans continue spending at a healthy pace.',
      url: '#',
      source: 'Reuters',
      datetime: Date.now() / 1000,
    },
    {
      headline: 'Energy Prices Stabilize as Supply Concerns Ease',
      summary: 'Oil prices found equilibrium after weeks of volatility tied to geopolitical tensions.',
      url: '#',
      source: 'WSJ',
      datetime: Date.now() / 1000,
    },
    {
      headline: 'Housing Market Shows Signs of Recovery as Mortgage Rates Dip',
      summary: 'Home sales ticked up last month as potential buyers returned to the market.',
      url: '#',
      source: 'CNBC',
      datetime: Date.now() / 1000,
    },
  ]
}
