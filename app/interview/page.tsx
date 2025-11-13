'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import VoiceAgentReal from '@/components/voice-agent/voice-agent-real'
import { VAPI_ASSISTANT_CONFIGS } from '@/lib/vapi-real'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Mic } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'

interface InterviewParams {
  role?: string
  type?: string
  level?: string
  techStack?: string[]
  questionCount?: number
}

export default function InterviewGenerationPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  
  const [params, setParams] = useState<InterviewParams>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [showVoiceInterface, setShowVoiceInterface] = useState(true)

  const handleTranscriptUpdate = async (messages: any[]) => {
    // Extract parameters from the conversation
    const lastMessage = messages[messages.length - 1]
    
    if (lastMessage?.role === 'assistant') {
      // Check if the assistant has collected all parameters
      const content = lastMessage.content.toLowerCase()
      
      if (content.includes('ready to generate') || content.includes('generating your interview')) {
        setIsGenerating(true)
        
        try {
          // Call the API to generate interview
          const response = await fetch('/api/vapi/generate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ...params,
              userId: user?.uid,
            }),
          })

          if (response.ok) {
            const { interviewId } = await response.json()
            toast({
              title: "Interview Generated!",
              description: "Your personalized interview has been created successfully.",
            })
            router.push(`/interview/${interviewId}/session`)
          } else {
            throw new Error('Failed to generate interview')
          }
        } catch (error) {
          console.error('Error generating interview:', error)
          toast({
            title: "Generation Failed",
            description: "There was an error generating your interview. Please try again.",
            variant: "destructive",
          })
        } finally {
          setIsGenerating(false)
        }
      }
    }
  }

  const handleCallStart = () => {
    setShowVoiceInterface(true)
  }

  const handleCallEnd = () => {
    // Optionally handle call end
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please sign in to create interviews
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
            <h1 className="text-2xl font-bold text-gray-900 ml-4">Create New Interview</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Mic className="w-5 h-5 mr-2" />
                Voice-Guided Interview Setup
              </CardTitle>
              <CardDescription>
                Use your voice to create a personalized mock interview. The AI assistant will guide you through setting up your interview parameters.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Tell us what position you want to practice for</p>
                <p>• Choose your interview type (technical, behavioral, mixed)</p>
                <p>• Select your experience level</p>
                <p>• Specify technologies you want to focus on</p>
                <p>• Decide how many questions you'd like</p>
              </div>
            </CardContent>
          </Card>

          {/* Voice Agent */}
          {showVoiceInterface && (
            <VoiceAgentReal
              assistantConfig={VAPI_ASSISTANT_CONFIGS.INTERVIEW_SETUP}
              onCallStart={handleCallStart}
              onCallEnd={handleCallEnd}
              onTranscriptUpdate={handleTranscriptUpdate}
            />
          )}

          {/* Generating State */}
          {isGenerating && (
            <Card>
              <CardContent className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Generating Your Interview
                </h3>
                <p className="text-gray-600">
                  Our AI is creating personalized questions based on your requirements...
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
