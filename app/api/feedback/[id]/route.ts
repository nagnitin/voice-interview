import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { adminDb } from '@/lib/firebase-admin'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get session to verify ownership
    const sessionDoc = await adminDb.collection('sessions').doc(params.id).get()
    
    if (!sessionDoc.exists) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    const sessionData = sessionDoc.data()
    
    if (sessionData?.userId !== session.uid) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Get feedback for this session
    const feedbackQuery = await adminDb
      .collection('feedback')
      .where('sessionId', '==', params.id)
      .limit(1)
      .get()

    if (feedbackQuery.empty) {
      return NextResponse.json({ error: 'Feedback not found' }, { status: 404 })
    }

    const feedbackDoc = feedbackQuery.docs[0]
    const feedback = {
      id: feedbackDoc.id,
      ...feedbackDoc.data(),
      createdAt: feedbackDoc.data()?.createdAt.toDate(),
    }

    return NextResponse.json(feedback)
  } catch (error) {
    console.error('Error fetching feedback:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
