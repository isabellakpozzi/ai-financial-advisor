'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { BookmarkCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Suggestion {
  id: string
  title: string
  description: string
  category: string
  priority: string
  date: string
}

const CATEGORY_COLORS: Record<string, string> = {
  investing: 'bg-blue-100 text-blue-700',
  savings: 'bg-green-100 text-green-700',
  education: 'bg-purple-100 text-purple-700',
  action_item: 'bg-orange-100 text-orange-700',
}

export function SavedSuggestions() {
  const [saved, setSaved] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/saved')
      .then((r) => r.json())
      .then(setSaved)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-blue-600" />
            Saved Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <BookmarkCheck className="h-5 w-5 text-blue-600" />
          Saved Suggestions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {saved.length === 0 ? (
          <div className="text-center py-8">
            <BookmarkCheck className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No saved suggestions yet.</p>
            <p className="text-xs text-slate-400 mt-1">
              Bookmark suggestions from your dashboard to see them here.
            </p>
          </div>
        ) : (
          saved.map((s) => (
            <div
              key={s.id}
              className="border border-slate-200 rounded-xl p-4 bg-white"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="font-semibold text-slate-800 text-sm">{s.title}</h4>
                <span className="text-xs text-slate-400 shrink-0">{s.date}</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-2">{s.description}</p>
              <Badge className={cn('text-xs capitalize', CATEGORY_COLORS[s.category] ?? 'bg-slate-100 text-slate-600')}>
                {s.category.replace('_', ' ')}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
