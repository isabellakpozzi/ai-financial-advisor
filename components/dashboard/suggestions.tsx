'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Sparkles, Bookmark, X, BookmarkCheck, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Suggestion {
  id: string
  title: string
  description: string
  category: string
  priority: string
  saved: boolean
  dismissed: boolean
}

const CATEGORY_COLORS: Record<string, string> = {
  investing: 'bg-blue-100 text-blue-700',
  savings: 'bg-green-100 text-green-700',
  education: 'bg-purple-100 text-purple-700',
  action_item: 'bg-orange-100 text-orange-700',
}

const PRIORITY_COLORS: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-slate-100 text-slate-600',
}

export function Suggestions() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/suggestions')
      .then((r) => r.json())
      .then(setSuggestions)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function handleAction(id: string, action: 'save' | 'dismiss') {
    await fetch('/api/dashboard/suggestions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    })
    setSuggestions((prev) =>
      action === 'dismiss'
        ? prev.filter((s) => s.id !== id)
        : prev.map((s) => (s.id === id ? { ...s, saved: true } : s))
    )
  }

  if (loading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            Personalized Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-600" />
          Personalized Suggestions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.filter((s) => !s.dismissed).map((s) => (
          <div
            key={s.id}
            className="border border-slate-200 rounded-xl p-4 bg-white hover:border-blue-200 transition-colors"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="font-semibold text-slate-800 text-sm leading-snug">{s.title}</h4>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => handleAction(s.id, 'save')}
                  className={cn(
                    'p-1.5 rounded-lg transition-colors',
                    s.saved
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
                  )}
                  title={s.saved ? 'Saved' : 'Save'}
                >
                  {s.saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => handleAction(s.id, 'dismiss')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  title="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-3">{s.description}</p>

            <div className="flex gap-2">
              <Badge className={cn('text-xs capitalize', CATEGORY_COLORS[s.category] ?? 'bg-slate-100 text-slate-600')}>
                {s.category.replace('_', ' ')}
              </Badge>
              <Badge className={cn('text-xs capitalize', PRIORITY_COLORS[s.priority] ?? 'bg-slate-100 text-slate-600')}>
                {s.priority} priority
              </Badge>
            </div>
          </div>
        ))}

        {suggestions.filter((s) => !s.dismissed).length === 0 && (
          <p className="text-sm text-slate-500 text-center py-4">
            All suggestions reviewed! Check back tomorrow for new ones.
          </p>
        )}

        {/* Disclaimer */}
        <Alert className="border-amber-200 bg-amber-50 mt-4">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-xs text-amber-800">
            <strong>Disclaimer:</strong> This is AI-generated educational content, not professional
            financial advice. Consult a licensed financial advisor before making investment decisions.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
