import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { generateInterviewQuestions } from '@/lib/gemini'
import { createInterview } from '@/lib/actions/interview-actions'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { role, type, level, techStack, questionCount, userId } = body

    if (!role || !type || !level || !questionCount) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    // Generate interview questions using Gemini
    const { title, questions } = await generateInterviewQuestions({
      role,
      type,
      level,
      techStack: techStack || [],
      questionCount: parseInt(questionCount),
    })

    // Create interview in database
    const interviewId = await createInterview({
      title,
      role,
      type,
      level,
      techStack: techStack || [],
      questions,
      createdBy: userId || session.id,
      isPublic: false, // Private by default
    })

    return NextResponse.json({ 
      success: true, 
      interviewId,
      title,
      questionCount: questions.length 
    })

  } catch (error) {
    console.error('Error in interview generation API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
