export interface User {
  uid: string
  email: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface Interview {
  id: string
  title: string
  role: string
  type: InterviewType
  level: InterviewLevel
  techStack: string[]
  questions: Question[]
  createdBy: string
  createdAt: Date
  updatedAt: Date
  isPublic: boolean
}

export interface Question {
  id: string
  question: string
  type: 'technical' | 'behavioral' | 'situational'
  difficulty: 'easy' | 'medium' | 'hard'
  expectedAnswer?: string
}

export type InterviewType = 'technical' | 'behavioral' | 'mixed' | 'system-design' | 'case-study'
export type InterviewLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'principal'

export interface InterviewSession {
  id: string
  interviewId: string
  userId: string
  startedAt: Date
  endedAt?: Date
  transcript: Message[]
  status: 'active' | 'completed' | 'abandoned'
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface Feedback {
  id: string
  sessionId: string
  userId: string
  totalScore: number
  strengths: string[]
  areasForImprovement: string[]
  finalAssessment: string
  categoryScores: CategoryScore[]
  createdAt: Date
}

export interface CategoryScore {
  category: string
  score: number
  feedback: string
}

export const CATEGORIES = [
  'Communication',
  'Technical Knowledge',
  'Problem Solving',
  'Cultural Fit',
  'Confidence/Clarity'
] as const

export type CategoryType = typeof CATEGORIES[number]
