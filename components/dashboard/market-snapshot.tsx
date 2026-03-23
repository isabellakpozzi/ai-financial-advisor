'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, RefreshCw, BarChart3 } from 'lucide-react'

interface Quote {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
}

interface SnapshotData {
  quotes: Quote[]
  aiSummary: string
  generatedAt: string
}

export function MarketSnapshot() {
  const [data, setData] = useState<SnapshotData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/api/dashboard/snapshot')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Market Snapshot
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/4" />
        </CardContent>
      </Card>
    )
  }

  if (error || !data) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Market Snapshot
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500 text-sm">
            Market data temporarily unavailable — check back soon.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Market Snapshot
          </CardTitle>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <RefreshCw className="h-3 w-3" />
            Updated 2x daily
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Index cards */}
        <div className="grid grid-cols-3 gap-3">
          {data.quotes.map((q) => {
            const isUp = q.changePercent >= 0
            return (
              <div
                key={q.symbol}
                className={`rounded-xl p-3 ${isUp ? 'bg-emerald-50' : 'bg-red-50'}`}
              >
                <p className="text-xs font-medium text-slate-500">{q.name}</p>
                <p className="text-base font-bold text-slate-800 mt-1">
                  ${q.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <div className={`flex items-center gap-0.5 mt-0.5 ${isUp ? 'text-emerald-600' : 'text-red-500'}`}>
                  {isUp ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  <span className="text-xs font-medium">
                    {isUp ? '+' : ''}{q.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* AI Summary */}
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-xs font-semibold text-blue-600 mb-2 uppercase tracking-wide">
            AI Summary
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">{data.aiSummary}</p>
        </div>
      </CardContent>
    </Card>
  )
}
