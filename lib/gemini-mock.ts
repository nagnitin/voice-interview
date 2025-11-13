// Mock Gemini AI implementation for development
// Replace this with actual Gemini AI SDK when available

import { Interview, Question, InterviewType, InterviewLevel } from '@/lib/types'

const questionSchema = {
  id: '',
  question: '',
  type: 'technical' as const,
  difficulty: 'medium' as const,
  expectedAnswer: '',
}

const interviewSchema = {
  title: '',
  questions: [] as Question[],
}

export async function generateInterviewQuestions(params: {
  role: string
  type: InterviewType
  level: InterviewLevel
  techStack: string[]
  questionCount: number
}): Promise<{ title: string; questions: Question[] }> {
  try {
    const { role, type, level, techStack, questionCount } = params
    
    // Generate mock questions based on parameters
    const mockQuestions: Question[] = []
    const techStackText = techStack.length > 0 ? techStack.join(', ') : 'general programming'
    
    for (let i = 1; i <= questionCount; i++) {
      const questionTypes = ['technical', 'behavioral', 'situational'] as const
      const difficulties = ['easy', 'medium', 'hard'] as const
      
      const questionType = questionTypes[i % questionTypes.length]
      const difficulty = difficulties[Math.floor(i / 3) % difficulties.length]
      
      let questionText = ''
      let expectedAnswer = ''
      
      if (questionType === 'technical') {
        questionText = `Explain ${techStackText} concepts related to ${role} development. What are the key principles and best practices?`
        expectedAnswer = `This is a technical question about ${techStackText} in the context of ${role} development. Key areas to cover include architecture, performance, security, and maintainability.`
      } else if (questionType === 'behavioral') {
        questionText = `Describe a challenging project you worked on as a ${role}. How did you overcome obstacles and what did you learn?`
        expectedAnswer = `This behavioral question asks for a specific example of problem-solving and learning in a ${level}-level ${role} context.`
      } else {
        questionText = `How would you handle a situation where you disagree with a technical decision made by your team lead?`
        expectedAnswer = `This situational question tests communication skills and professional conflict resolution in a ${role} context.`
      }
      
      mockQuestions.push({
        id: i.toString(),
        question: questionText,
        type: questionType,
        difficulty,
        expectedAnswer,
      })
    }
    
    const title = `${level.charAt(0).toUpperCase() + level.slice(1)} ${role} Interview - ${type.charAt(0).toUpperCase() + type.slice(1)}`
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return {
      title,
      questions: mockQuestions,
    }
  } catch (error) {
    console.error('Error generating mock interview questions:', error)
    throw error
  }
}

const feedbackCategorySchema = {
  category: '',
  score: 0,
  feedback: '',
}

const feedbackSchema = {
  totalScore: 0,
  strengths: [] as string[],
  areasForImprovement: [] as string[],
  finalAssessment: '',
  categoryScores: [] as Array<{
    category: string
    score: number
    feedback: string
  }>,
}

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
    // Generate mock feedback based on transcript length and content
    const messageCount = transcript.length
    const userMessages = transcript.filter(msg => msg.role === 'user').length
    
    // Calculate mock scores based on conversation engagement
    const baseScore = Math.min(85, 40 + (userMessages * 8) + Math.random() * 20)
    const totalScore = Math.round(baseScore)
    
    const strengths = [
      'Clear communication style',
      'Good technical knowledge demonstration',
      'Professional demeanor throughout the interview',
      'Thoughtful responses to complex questions',
    ]
    
    const areasForImprovement = [
      'Could provide more specific examples in responses',
      'Consider elaborating on technical concepts with more detail',
      'Practice structuring answers using the STAR method',
      'Work on providing more concrete metrics and outcomes',
    ]
    
    const categoryScores = [
      {
        category: 'Communication',
        score: Math.round(totalScore + Math.random() * 10 - 5),
        feedback: 'Clear and articulate responses with good structure.',
      },
      {
        category: 'Technical Knowledge',
        score: Math.round(totalScore + Math.random() * 15 - 10),
        feedback: 'Demonstrates solid understanding of core concepts.',
      },
      {
        category: 'Problem Solving',
        score: Math.round(totalScore + Math.random() * 12 - 8),
        feedback: 'Shows logical thinking and systematic approach.',
      },
      {
        category: 'Cultural Fit',
        score: Math.round(totalScore + Math.random() * 8 - 4),
        feedback: 'Professional attitude and collaborative mindset.',
      },
      {
        category: 'Confidence/Clarity',
        score: Math.round(totalScore + Math.random() * 10 - 6),
        feedback: 'Confident delivery with room for improvement in detail.',
      },
    ].map(cat => ({
      ...cat,
      score: Math.max(0, Math.min(100, cat.score)),
    }))
    
    const finalAssessment = `Overall, this was a ${totalScore >= 80 ? 'strong' : totalScore >= 60 ? 'solid' : 'developing'} interview performance. The candidate demonstrated ${totalScore >= 80 ? 'excellent' : 'good'} communication skills and showed ${totalScore >= 70 ? 'strong' : 'adequate'} technical knowledge. ${totalScore >= 80 ? 'Continue building on these strengths.' : 'Focus on the areas for improvement to enhance future interview performance.'}`
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    return {
      totalScore,
      strengths: strengths.slice(0, Math.floor(Math.random() * 3) + 2),
      areasForImprovement: areasForImprovement.slice(0, Math.floor(Math.random() * 3) + 2),
      finalAssessment,
      categoryScores,
    }
  } catch (error) {
    console.error('Error generating mock feedback:', error)
    throw error
  }
}
