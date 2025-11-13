import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth-simple'

export async function GET(request: NextRequest) {
  try {
    const user = await getServerSession()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    return NextResponse.json({ user, success: true })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
