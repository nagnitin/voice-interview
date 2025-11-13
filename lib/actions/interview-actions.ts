// Mock interview actions for development
// Replace with actual Firestore operations when available

import { Interview } from '@/lib/types'

// Mock data storage
let mockInterviews: Interview[] = []
let mockSessions: any[] = []

export async function getInterviews(userId?: string, userSpecific?: boolean, limit?: number): Promise<Interview[]> {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    if (userSpecific && userId) {
      return mockInterviews.filter(interview => interview.createdBy === userId)
    } else if (!userSpecific) {
      return mockInterviews.filter(interview => interview.isPublic).slice(0, limit || 10)
    }
    
    return mockInterviews.slice(0, limit || 10)
  } catch (error) {
    console.error('Error fetching interviews:', error)
    return []
  }
}

export async function getInterviewById(id: string): Promise<Interview | null> {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    const interview = mockInterviews.find(i => i.id === id)
    return interview || null
  } catch (error) {
    console.error('Error fetching interview:', error)
    return null
  }
}

export async function createInterview(interviewData: Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 200))
    
    const now = new Date()
    const id = 'mock-interview-' + Date.now()
    
    const newInterview: Interview = {
      id,
      ...interviewData,
      createdAt: now,
      updatedAt: now,
    }
    
    mockInterviews.push(newInterview)
    return id
  } catch (error) {
    console.error('Error creating interview:', error)
    throw error
  }
}

export async function createInterviewSession(sessionData: {
  interviewId: string
  userId: string
  transcript: any[]
}): Promise<string> {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    const id = 'mock-session-' + Date.now()
    const session = {
      id,
      ...sessionData,
      startedAt: new Date(),
      status: 'active',
    }
    
    mockSessions.push(session)
    return id
  } catch (error) {
    console.error('Error creating interview session:', error)
    throw error
  }
}

export async function updateInterviewSession(sessionId: string, updates: any): Promise<void> {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    const sessionIndex = mockSessions.findIndex(s => s.id === sessionId)
    if (sessionIndex !== -1) {
      mockSessions[sessionIndex] = {
        ...mockSessions[sessionIndex],
        ...updates,
        updatedAt: new Date(),
      }
    }
  } catch (error) {
    console.error('Error updating interview session:', error)
    throw error
  }
}