import { cookies } from 'next/headers'

export interface SimpleUser {
  id: string
  email: string
  name: string
  createdAt: string
}

export async function getServerSession(): Promise<SimpleUser | null> {
  try {
    const cookieStore = cookies()
    const sessionCookie = cookieStore.get('auth-session')?.value

    if (!sessionCookie) {
      return null
    }

    const user = JSON.parse(sessionCookie)
    return user
  } catch (error) {
    console.error('Error getting session:', error)
    return null
  }
}

export async function createSession(user: SimpleUser): Promise<string> {
  const sessionData = JSON.stringify(user)
  return sessionData
}

export async function validateCredentials(email: string, password: string): Promise<SimpleUser | null> {
  // Simple validation - in a real app, you'd check against a database
  // For demo purposes, any email/password combination works
  if (!email || !password) {
    return null
  }

  const user: SimpleUser = {
    id: 'user-' + Date.now(),
    email,
    name: email.split('@')[0],
    createdAt: new Date().toISOString(),
  }

  return user
}
