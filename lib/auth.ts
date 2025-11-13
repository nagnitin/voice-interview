import { getServerSession as getSimpleSession } from './auth-simple'

export async function getServerSession() {
  return await getSimpleSession()
}

export async function createSessionCookie(idToken: string) {
  // Simple session cookie creation
  return 'session-cookie'
}

export async function revokeSessionCookie(sessionCookie: string) {
  // Simple session cookie revocation
  console.log('Revoking session cookie')
}
