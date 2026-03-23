'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Lightbulb } from 'lucide-react'

interface Tidbit {
  term: string
  definition: string
  example: string
  whyItMatters: string
}

export function DailyTidbit() {
  const [tidbit, setTidbit] = useState<Tidbit | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/tidbit')
      .then((r) => r.json())
      .then(setTidbit)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            Term of the Day
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-6 w-1/3 bg-amber-200" />
          <Skeleton className="h-4 w-full bg-amber-100" />
          <Skeleton className="h-4 w-5/6 bg-amber-100" />
          <Skeleton className="h-4 w-4/5 bg-amber-100" />
        </CardContent>
      </Card>
    )
  }

  if (!tidbit) return null

  return (
    <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-orange-50 border-l-4 border-l-amber-400">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-amber-700">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          Term of the Day
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <h3 className="text-xl font-bold text-amber-800">{tidbit.term}</h3>

        <div>
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-1">
            What it means
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">{tidbit.definition}</p>
        </div>

        <div>
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-1">
            Real-world example
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">{tidbit.example}</p>
        </div>

        <div className="bg-amber-100 rounded-lg p-3">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">
            💡 Why it matters
          </p>
          <p className="text-sm text-amber-800 leading-relaxed">{tidbit.whyItMatters}</p>
        </div>
      </CardContent>
    </Card>
  )
}
