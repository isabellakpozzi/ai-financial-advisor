'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Newspaper, ExternalLink } from 'lucide-react'

interface Headline {
  id: string
  originalHeadline: string
  simplifiedHeadline: string
  explanation: string
  url: string | null
  source: string | null
}

interface SnapshotData {
  headlines: Headline[]
}

export function Headlines() {
  const [headlines, setHeadlines] = useState<Headline[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/snapshot')
      .then((r) => r.json())
      .then((d: SnapshotData) => setHeadlines(d.headlines ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-blue-600" />
            Today&apos;s Headlines
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Newspaper className="h-5 w-5 text-blue-600" />
          Today&apos;s Headlines
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {headlines.map((h) => (
          <div key={h.id} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="text-sm font-semibold text-slate-800 leading-snug">
                {h.simplifiedHeadline}
              </p>
              {h.url && h.url !== '#' && (
                <a
                  href={h.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">{h.explanation}</p>
            {h.source && (
              <Badge variant="secondary" className="mt-2 text-xs">
                {h.source}
              </Badge>
            )}
          </div>
        ))}

        {headlines.length === 0 && (
          <p className="text-sm text-slate-500">
            No headlines available yet — check back after the next market update.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
