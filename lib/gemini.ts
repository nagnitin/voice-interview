import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'
import { Interview, Question, InterviewType, InterviewLevel } from '@/lib/types'

const questionSchema = z.object({
  id: z.string(),
  question: z.string(),
  type: z.enum(['technical', 'behavioral', 'situational']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  expectedAnswer: z.string().optional(),
})

const interviewSchema = z.object({
  title: z.string(),
  questions: z.array(questionSchema),
})

export async function generateInterviewQuestions(params: {
  role: string
  type: InterviewType
  level: InterviewLevel
  techStack: string[]
  questionCount: number
}): Promise<{ title: string; questions: Question[] }> {
  try {
    const { role, type, level, techStack, questionCount } = params
    
    const techStackText = techStack.length > 0 ? ` focusing on ${techStack.join(', ')}` : ''
    
    const prompt = `Generate ${questionCount} interview questions for a ${level}-level ${role} position${techStackText}.
    
The interview should be ${type} type with a mix of:
- Technical questions (if applicable)
- Behavioral questions
- Situational questions

Requirements:
- Questions should be appropriate for ${level} level
- Include expected answers for technical questions
- Vary difficulty levels appropriately
- Make questions realistic and industry-relevant
- Format as JSON with title and questions array

Example structure:
{
  "title": "Senior React Developer Interview",
  "questions": [
    {
      "id": "1",
      "question": "Explain the difference between React hooks and class components",
      "type": "technical",
      "difficulty": "medium",
      "expectedAnswer": "React hooks allow functional components to use state and lifecycle methods..."
    }
  ]
}`

    const result = await generateObject({
      model: google('gemini-1.5-pro'),
      schema: interviewSchema,
      prompt,
    })

    return result.object
  } catch (error) {
    console.error('Error generating interview questions:', error)
    // Fallback to mock questions if API fails
    const fallbackQuestions: Question[] = []
    for (let i = 1; i <= questionCount; i++) {
      fallbackQuestions.push({
        id: i.toString(),
        question: `Sample question ${i} for ${role} position`,
        type: 'technical',
        difficulty: 'medium',
        expectedAnswer: 'Sample expected answer',
      })
    }
    return {
      title: `${level.charAt(0).toUpperCase() + level.slice(1)} ${role} Interview`,
      questions: fallbackQuestions,
    }
  }
}

const feedbackCategorySchema = z.object({
  category: z.string(),
  score: z.number().min(0).max(100),
  feedback: z.string(),
})

const feedbackSchema = z.object({
  totalScore: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
  categoryScores: z.array(feedbackCategorySchema),
})

export async function generateFeedback(transcript: any[]): Promise<{
  totalScore: number
  strengths: string[]
  areasForImprovement: string[]
  finalAssessment: string
  categoryScores: Array<{
    category: string
    score: number
    feedback: string
  }>
}> {
  try {
    const conversationText = transcript
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n')

    const prompt = `Analyze this mock interview conversation and provide detailed feedback.

Conversation:
${conversationText}

Please provide structured feedback including:
1. Overall score (0-100)
2. Key strengths demonstrated
3. Areas for improvement
4. Final assessment
5. Category scores for: Communication, Technical Knowledge, Problem Solving, Cultural Fit, Confidence/Clarity

Be constructive, specific, and professional in your feedback.`

    const result = await generateObject({
      model: google('gemini-1.5-pro'),
      schema: feedbackSchema,
      prompt,
    })

    return result.object
  } catch (error) {
    console.error('Error generating feedback:', error)
    // Fallback to mock feedback if API fails
    const fallbackFeedback = {
      totalScore: 75,
      strengths: ['Clear communication', 'Good technical knowledge'],
      areasForImprovement: ['Provide more examples', 'Elaborate on technical concepts'],
      finalAssessment: 'Good interview performance with room for improvement.',
      categoryScores: [
        { category: 'Communication', score: 80, feedback: 'Clear and articulate.' },
        { category: 'Technical Knowledge', score: 75, feedback: 'Solid understanding.' },
        { category: 'Problem Solving', score: 70, feedback: 'Logical approach.' },
        { category: 'Cultural Fit', score: 85, feedback: 'Professional attitude.' },
        { category: 'Confidence/Clarity', score: 75, feedback: 'Confident delivery.' },
      ],
    }
    return fallbackFeedback
  }
}
