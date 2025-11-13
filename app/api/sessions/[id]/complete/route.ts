import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { updateInterviewSession } from '@/lib/actions/interview-actions'
import { generateFeedback } from '@/lib/gemini'
import { adminDb } from '@/lib/firebase-admin'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { transcript } = body

    // Update session with transcript and mark as completed
    await updateInterviewSession(params.id, {
      transcript,
      status: 'completed',
      endedAt: new Date(),
    })

    // Generate feedback using Gemini
    const feedback = await generateFeedback(transcript)

    // Save feedback to database
    const feedbackDoc = await adminDb.collection('feedback').add({
      sessionId: params.id,
      userId: session.uid,
      ...feedback,
      createdAt: new Date(),
    })

    return NextResponse.json({ 
      success: true, 
      feedbackId: feedbackDoc.id 
    })
  } catch (error) {
    console.error('Error completing session:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
