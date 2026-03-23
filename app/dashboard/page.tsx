import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { MarketSnapshot } from '@/components/dashboard/market-snapshot'
import { Headlines } from '@/components/dashboard/headlines'
import { DailyTidbit } from '@/components/dashboard/daily-tidbit'
import { Suggestions } from '@/components/dashboard/suggestions'
import { format } from 'date-fns'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const userId = (session!.user as { id: string }).id

  const profile = await prisma.userProfile.findUnique({ where: { userId } })
  const firstName = session?.user?.email?.split('@')[0] ?? 'there'
  const today = format(new Date(), 'EEEE, MMMM d')

  const knowledgeLabel =
    profile?.knowledgeLevel === 'beginner'
      ? 'Beginner'
      : profile?.knowledgeLevel === 'some_experience'
      ? 'Some Experience'
      : 'Intermediate'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Good {getGreeting()}, {firstName}!
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">{today}</p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs text-slate-400">Knowledge level</p>
          <p className="text-sm font-medium text-blue-600">{knowledgeLabel}</p>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          <MarketSnapshot />
          <DailyTidbit />
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Suggestions />
          <Headlines />
        </div>
      </div>
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}
