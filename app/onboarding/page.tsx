'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { TrendingUp, ChevronRight, ChevronLeft, Check, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = ['Age Range', 'Knowledge Level', 'Life Stage', 'Monthly Budget', 'Goals', 'Risk Tolerance']

interface OnboardingData {
  ageRange: string
  knowledgeLevel: string
  lifeStage: string
  monthlyInvestable: string
  goals: string[]
  riskTolerance: string
}

const AGE_RANGES = ['Under 18', '18–25', '26–35', '36–45', '46–55', '56–65', '65+']

const KNOWLEDGE_LEVELS = [
  { id: 'beginner', label: 'Beginner', desc: "I'm just getting started and want to learn the basics" },
  { id: 'some_experience', label: 'Some Experience', desc: 'I know a little but want to improve my knowledge' },
  { id: 'intermediate', label: 'Intermediate', desc: 'I have a solid foundation and want to grow further' },
]

const LIFE_STAGES = [
  { id: 'student', label: 'Student', desc: 'Currently in school or university' },
  { id: 'early_career', label: 'Early Career', desc: 'Just starting out professionally (0–10 years)' },
  { id: 'mid_career', label: 'Mid Career', desc: 'Established in my career (10–25 years)' },
  { id: 'approaching_retirement', label: 'Near Retirement', desc: 'Within 10 years of retirement' },
  { id: 'retired', label: 'Retired', desc: 'Already retired or semi-retired' },
]

const MONTHLY_AMOUNTS = [
  { id: '$0-50', label: '$0 – $50', desc: 'Just getting started' },
  { id: '$50-100', label: '$50 – $100', desc: 'Building the habit' },
  { id: '$100-500', label: '$100 – $500', desc: 'Consistently investing' },
  { id: '$500-1000', label: '$500 – $1,000', desc: 'Serious about growing wealth' },
  { id: '$1000+', label: '$1,000+', desc: 'Maximizing my potential' },
]

const GOALS = [
  { id: 'emergency_fund', label: 'Build Emergency Fund', icon: '🛡️' },
  { id: 'save_house', label: 'Save for a Home', icon: '🏠' },
  { id: 'retirement', label: 'Save for Retirement', icon: '🌅' },
  { id: 'grow_wealth', label: 'Grow My Wealth', icon: '📈' },
  { id: 'pay_debt', label: 'Pay Off Debt', icon: '💳' },
  { id: 'education', label: 'Save for Education', icon: '🎓' },
]

const RISK_LEVELS = [
  {
    id: 'conservative',
    label: 'Conservative',
    desc: 'I prefer stability. Slower growth is fine as long as I protect what I have.',
    color: 'bg-green-100 border-green-300 text-green-800',
    selectedColor: 'bg-green-500 border-green-500 text-white',
  },
  {
    id: 'moderate',
    label: 'Moderate',
    desc: 'I can handle some ups and downs for better long-term growth.',
    color: 'bg-blue-100 border-blue-300 text-blue-800',
    selectedColor: 'bg-blue-500 border-blue-500 text-white',
  },
  {
    id: 'aggressive',
    label: 'Aggressive',
    desc: "I'm comfortable with significant volatility in pursuit of maximum growth.",
    color: 'bg-purple-100 border-purple-300 text-purple-800',
    selectedColor: 'bg-purple-500 border-purple-500 text-white',
  },
]

function OptionButton({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full text-left px-4 py-3 rounded-xl border-2 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-400',
        selected
          ? 'border-blue-500 bg-blue-50'
          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/30',
        className
      )}
    >
      {children}
    </button>
  )
}

export default function OnboardingPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<OnboardingData>({
    ageRange: '',
    knowledgeLevel: '',
    lifeStage: '',
    monthlyInvestable: '',
    goals: [],
    riskTolerance: '',
  })

  const progress = ((step + 1) / STEPS.length) * 100

  function canAdvance(): boolean {
    switch (step) {
      case 0: return !!data.ageRange
      case 1: return !!data.knowledgeLevel
      case 2: return !!data.lifeStage
      case 3: return !!data.monthlyInvestable
      case 4: return data.goals.length > 0
      case 5: return !!data.riskTolerance
      default: return false
    }
  }

  function toggleGoal(id: string) {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.includes(id)
        ? prev.goals.filter((g) => g !== id)
        : [...prev.goals, id],
    }))
  }

  async function handleFinish() {
    setSaving(true)
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        router.push('/dashboard')
        router.refresh()
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="p-2 bg-blue-600 rounded-xl">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-800">FinWise</span>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-slate-500 mb-2">
            <span>Step {step + 1} of {STEPS.length}</span>
            <span>{STEPS[step]}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="text-xl">
              {step === 0 && "What's your age range?"}
              {step === 1 && 'How would you describe your financial knowledge?'}
              {step === 2 && "What's your current life stage?"}
              {step === 3 && 'How much can you invest monthly?'}
              {step === 4 && 'What are your financial goals?'}
              {step === 5 && "What's your risk tolerance?"}
            </CardTitle>
            <CardDescription>
              {step === 0 && 'This helps us tailor advice to your stage of life.'}
              {step === 1 && "We'll match the complexity of advice to your comfort level."}
              {step === 2 && 'Different stages call for different financial strategies.'}
              {step === 3 && 'Even small amounts can make a big difference over time.'}
              {step === 4 && 'Select all that apply — you can have more than one goal!'}
              {step === 5 && "How comfortable are you with market ups and downs?"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            {/* Step 0: Age Range */}
            {step === 0 && (
              <div className="grid grid-cols-2 gap-2">
                {AGE_RANGES.map((range) => (
                  <OptionButton
                    key={range}
                    selected={data.ageRange === range}
                    onClick={() => setData((prev) => ({ ...prev, ageRange: range }))}
                  >
                    <span className="font-medium text-slate-700">{range}</span>
                    {data.ageRange === range && (
                      <Check className="inline ml-2 h-4 w-4 text-blue-600" />
                    )}
                  </OptionButton>
                ))}
              </div>
            )}

            {/* Step 1: Knowledge Level */}
            {step === 1 && (
              <div className="space-y-2">
                {KNOWLEDGE_LEVELS.map((lvl) => (
                  <OptionButton
                    key={lvl.id}
                    selected={data.knowledgeLevel === lvl.id}
                    onClick={() => setData((prev) => ({ ...prev, knowledgeLevel: lvl.id }))}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-slate-700">{lvl.label}</p>
                        <p className="text-sm text-slate-500 mt-0.5">{lvl.desc}</p>
                      </div>
                      {data.knowledgeLevel === lvl.id && (
                        <Check className="h-5 w-5 text-blue-600 mt-1 shrink-0" />
                      )}
                    </div>
                  </OptionButton>
                ))}
              </div>
            )}

            {/* Step 2: Life Stage */}
            {step === 2 && (
              <div className="space-y-2">
                {LIFE_STAGES.map((stage) => (
                  <OptionButton
                    key={stage.id}
                    selected={data.lifeStage === stage.id}
                    onClick={() => setData((prev) => ({ ...prev, lifeStage: stage.id }))}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-slate-700">{stage.label}</p>
                        <p className="text-sm text-slate-500 mt-0.5">{stage.desc}</p>
                      </div>
                      {data.lifeStage === stage.id && (
                        <Check className="h-5 w-5 text-blue-600 mt-1 shrink-0" />
                      )}
                    </div>
                  </OptionButton>
                ))}
              </div>
            )}

            {/* Step 3: Monthly Amount */}
            {step === 3 && (
              <div className="space-y-2">
                {MONTHLY_AMOUNTS.map((amount) => (
                  <OptionButton
                    key={amount.id}
                    selected={data.monthlyInvestable === amount.id}
                    onClick={() => setData((prev) => ({ ...prev, monthlyInvestable: amount.id }))}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-700">{amount.label}</p>
                        <p className="text-sm text-slate-500">{amount.desc}</p>
                      </div>
                      {data.monthlyInvestable === amount.id && (
                        <Check className="h-5 w-5 text-blue-600 shrink-0" />
                      )}
                    </div>
                  </OptionButton>
                ))}
              </div>
            )}

            {/* Step 4: Goals */}
            {step === 4 && (
              <div className="grid grid-cols-2 gap-2">
                {GOALS.map((goal) => {
                  const selected = data.goals.includes(goal.id)
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => toggleGoal(goal.id)}
                      className={cn(
                        'px-3 py-3 rounded-xl border-2 transition-all text-left focus:outline-none focus:ring-2 focus:ring-blue-400',
                        selected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                      )}
                    >
                      <div className="text-2xl mb-1">{goal.icon}</div>
                      <p className={cn('text-sm font-medium', selected ? 'text-blue-700' : 'text-slate-700')}>
                        {goal.label}
                      </p>
                      {selected && <Check className="h-3 w-3 text-blue-600 mt-1" />}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Step 5: Risk Tolerance */}
            {step === 5 && (
              <div className="space-y-3">
                {RISK_LEVELS.map((risk) => (
                  <OptionButton
                    key={risk.id}
                    selected={data.riskTolerance === risk.id}
                    onClick={() => setData((prev) => ({ ...prev, riskTolerance: risk.id }))}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge
                          className={cn(
                            'mb-1',
                            data.riskTolerance === risk.id ? risk.selectedColor : risk.color
                          )}
                        >
                          {risk.label}
                        </Badge>
                        <p className="text-sm text-slate-600">{risk.desc}</p>
                      </div>
                      {data.riskTolerance === risk.id && (
                        <Check className="h-5 w-5 text-blue-600 mt-1 shrink-0" />
                      )}
                    </div>
                  </OptionButton>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-4">
          <Button
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>

          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canAdvance()}
              className="gap-1 bg-blue-600 hover:bg-blue-700"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleFinish}
              disabled={!canAdvance() || saving}
              className="gap-1 bg-blue-600 hover:bg-blue-700"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-1" />Saving...</>
              ) : (
                <><Check className="h-4 w-4 mr-1" />Get Started</>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
