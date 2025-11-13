import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/auth'
import Dashboard from '@/components/dashboard/dashboard'

export default async function HomePage() {
  const session = await getServerSession()
  
  if (!session) {
    redirect('/auth/signin')
  }

  return <Dashboard />
}
