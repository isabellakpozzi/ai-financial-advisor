'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { CheckCircle2, Loader2, ChevronLeft } from 'lucide-react'
import Link from 'next/link'

interface Profile {
  ageRange: string
  knowledgeLevel: string
  lifeStage: string
  monthlyInvestable: string
  goals: string[]
  riskTolerance: string
}

const KNOWLEDGE_OPTIONS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'some_experience', label: 'Some Experience' },
  { id: 'intermediate', label: 'Intermediate' },
]

const RISK_OPTIONS = [
  { id: 'conservative', label: 'Conservative' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'aggressive', label: 'Aggressive' },
]

const GOALS_OPTIONS = [
  { id: 'emergency_fund', label: 'Build Emergency Fund' },
  { id: 'save_house', label: 'Save for a Home' },
  { id: 'retirement', label: 'Save for Retirement' },
  { id: 'grow_wealth', label: 'Grow My Wealth' },
  { id: 'pay_debt', label: 'Pay Off Debt' },
  { id: 'education', label: 'Save for Education' },
]

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/onboarding')
      .then((r) => r.json())
      .then(setProfile)
  }, [])

  function toggleGoal(id: string) {
    if (!profile) return
    setProfile({
      ...profile,
      goals: profile.goals.includes(id)
        ? profile.goals.filter((g) => g !== id)
        : [...profile.goals, id],
    })
  }

  async function handleSave() {
    if (!profile) return
    setSaving(true)
    try {
      await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-1">
              <ChevronLeft className="h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
            <p className="text-slate-500 text-sm">Update your financial profile</p>
          </div>
        </div>

        {saved && (
          <Alert className="mb-4 border-green-200 bg-green-50">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700">Profile saved successfully!</AlertDescription>
          </Alert>
        )}

        <div className="space-y-6">
          {/* Knowledge Level */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Financial Knowledge Level</CardTitle>
              <CardDescription>This affects how we explain concepts to you</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2 flex-wrap">
              {KNOWLEDGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, knowledgeLevel: opt.id })}
                  className={cn(
                    'px-4 py-2 rounded-lg border-2 text-sm font-medium transition-colors',
                    profile.knowledgeLevel === opt.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:border-blue-300'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Risk Tolerance */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Risk Tolerance</CardTitle>
              <CardDescription>How comfortable are you with investment volatility?</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2 flex-wrap">
              {RISK_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, riskTolerance: opt.id })}
                  className={cn(
                    'px-4 py-2 rounded-lg border-2 text-sm font-medium transition-colors',
                    profile.riskTolerance === opt.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:border-blue-300'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Goals */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Financial Goals</CardTitle>
              <CardDescription>Select all that apply</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {GOALS_OPTIONS.map((goal) => {
                const selected = profile.goals.includes(goal.id)
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => toggleGoal(goal.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg border-2 text-sm font-medium transition-colors',
                      selected
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:border-blue-300'
                    )}
                  >
                    {goal.label}
                  </button>
                )
              })}
            </CardContent>
          </Card>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}
