'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SignOutPage() {
  const { logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const handleSignOut = async () => {
      try {
        await logout()
        router.push('/auth/signin')
      } catch (error) {
        console.error('Error signing out:', error)
        // Still redirect even if there's an error
        router.push('/auth/signin')
      }
    }

    handleSignOut()
  }, [logout, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Signing Out</CardTitle>
          <CardDescription>
            Please wait while we sign you out...
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
        </CardContent>
      </Card>
    </div>
  )
}
