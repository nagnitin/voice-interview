'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import VoiceAgentReal from '@/components/voice-agent/voice-agent-real'
import { VAPI_ASSISTANT_CONFIGS } from '@/lib/vapi-real'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Clock, User, BarChart3 } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'
import { Interview, Message } from '@/lib/types'

export default function InterviewSessionPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const { toast } = useToast()
  
  const [interview, setInterview] = useState<Interview | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<Message[]>([])

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await fetch(`/api/interviews/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setInterview(data)
        } else {
          throw new Error('Failed to fetch interview')
        }
      } catch (error) {
        console.error('Error fetching interview:', error)
        toast({
          title: "Error",
          description: "Failed to load interview",
          variant: "destructive",
        })
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchInterview()
    }
  }, [params.id, router, toast])

  const handleCallStart = async () => {
    if (!interview || !user) return

    try {
      // Create interview session
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interviewId: interview.id,
          userId: user.uid,
        }),
      })

      if (response.ok) {
        const { sessionId: newSessionId } = await response.json()
        setSessionId(newSessionId)
      }
    } catch (error) {
      console.error('Error creating session:', error)
    }
  }

  const handleCallEnd = async () => {
    if (!sessionId) return

    try {
      // Update session status and generate feedback
      const response = await fetch(`/api/sessions/${sessionId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transcript,
        }),
      })

      if (response.ok) {
        toast({
          title: "Interview Complete!",
          description: "Your interview has been completed. Feedback is being generated.",
        })
        router.push(`/interview/${interview?.id}/feedback`)
      }
    } catch (error) {
      console.error('Error completing session:', error)
      toast({
        title: "Error",
        description: "Failed to complete interview session",
        variant: "destructive",
      })
    }
  }

  const handleTranscriptUpdate = (messages: Message[]) => {
    setTranscript(messages)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  if (!interview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Interview Not Found</CardTitle>
            <CardDescription>
              The interview you're looking for doesn't exist or you don't have access to it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full">Back to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please sign in to participate in interviews
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/auth/signin">
              <Button className="w-full">Sign In</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const assistantConfig = {
    ...VAPI_ASSISTANT_CONFIGS.INTERVIEW_CONDUCTOR,
    model: {
      ...VAPI_ASSISTANT_CONFIGS.INTERVIEW_CONDUCTOR.model,
      systemMessage: `${VAPI_ASSISTANT_CONFIGS.INTERVIEW_CONDUCTOR.model.systemMessage}
      
      Interview Questions to ask (in order):
      ${interview.questions.map((q, i) => `${i + 1}. ${q.question} (Type: ${q.type}, Difficulty: ${q.difficulty})`).join('\n')}
      
      Candidate Context:
      - Role: ${interview.role}
      - Level: ${interview.level}
      - Tech Stack: ${interview.techStack?.join(', ') || 'General'}
      
      Please conduct this interview professionally and help the candidate practice effectively.`,
    },
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 ml-4">Interview Session</h1>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Interview Info */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>{interview.title}</CardTitle>
                <CardDescription>{interview.role} Interview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    {interview.questions.length} questions
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    Estimated 15-30 minutes
                  </span>
                </div>

                {interview.techStack.length > 0 && (
                  <div>
                    <h4 className="font-medium text-sm mb-2">Tech Stack</h4>
                    <div className="flex flex-wrap gap-1">
                      {interview.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-sm mb-2">Interview Type</h4>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                    {interview.type}
                  </span>
                </div>

                <div>
                  <h4 className="font-medium text-sm mb-2">Level</h4>
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                    {interview.level}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Voice Agent */}
          <div className="lg:col-span-2">
            <VoiceAgentReal
              assistantConfig={assistantConfig}
              onCallStart={handleCallStart}
              onCallEnd={handleCallEnd}
              onTranscriptUpdate={handleTranscriptUpdate}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
