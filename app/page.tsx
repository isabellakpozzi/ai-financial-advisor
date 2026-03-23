import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect('/login')
  }

  const userId = (session.user as { id: string }).id
  const profile = await prisma.userProfile.findUnique({ where: { userId } })

  if (!profile) {
    redirect('/onboarding')
  }

  redirect('/dashboard')
}
