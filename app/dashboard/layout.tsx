import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { DashboardNav } from '@/components/dashboard/nav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect('/login')
  }

  const userId = (session.user as { id: string }).id
  const profile = await prisma.userProfile.findUnique({ where: { userId } })

  if (!profile) {
    redirect('/onboarding')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardNav userEmail={session.user.email ?? ''} />
      <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
