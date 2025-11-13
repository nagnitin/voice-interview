'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Mic, MicOff, Phone, PhoneOff, Volume2, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VoiceAgentProps {
  assistantConfig: any
  onCallStart?: () => void
  onCallEnd?: () => void
  onTranscriptUpdate?: (messages: any[]) => void
  className?: string
}

export default function VoiceAgentDemo({
  assistantConfig,
  onCallStart,
  onCallEnd,
  onTranscriptUpdate,
  className
}: VoiceAgentProps) {
  const [isConnecting, setIsConnecting] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [currentCall, setCurrentCall] = useState<any>(null)
  const [assistantId, setAssistantId] = useState<string | null>(null)
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Initialize mock assistant immediately
    setAssistantId('demo-assistant-' + Date.now())
    
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [])

  const startCall = async () => {
    if (!assistantId) {
      setError('Assistant not initialized')
      return
    }
    
    try {
      setIsConnecting(true)
      setError(null)
      setTranscript([])
      
      // Create mock call
      setCurrentCall({
        id: 'demo-call-' + Date.now(),
        status: 'in-progress'
      })
      
      // Start polling for call status
      startCallPolling()
      
      setIsActive(true)
      setIsConnecting(false)
      onCallStart?.()
      
      // Simulate initial greeting
      setTimeout(() => {
        const greeting = {
          role: 'assistant',
          content: assistantConfig.firstMessage || 'Hello! I\'m ready to help you.',
          timestamp: new Date()
        }
        setTranscript([greeting])
        onTranscriptUpdate?.([greeting])
      }, 1500)
      
    } catch (err: any) {
      console.error('Error starting call:', err)
      setError(`Failed to start call: ${err.message}`)
      setIsConnecting(false)
    }
  }

  const startCallPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
    }
    
    pollingIntervalRef.current = setInterval(async () => {
      try {
        // Simulate call status updates
        console.log('Demo mode - call active:', currentCall?.id)
        
        // Simulate call ending after some time (5% chance each poll)
        if (Math.random() < 0.05) {
          endCall()
        }
      } catch (err) {
        console.error('Error polling call status:', err)
      }
    }, 10000) // Poll every 10 seconds
  }

  const endCall = async () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
    
    if (currentCall) {
      try {
        console.log('Ending demo call:', currentCall.id)
      } catch (err) {
        console.error('Error ending call:', err)
      }
    }
    
    setIsActive(false)
    setCurrentCall(null)
    setIsSpeaking(false)
    onCallEnd?.()
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
    console.log(isMuted ? 'Microphone unmuted' : 'Microphone muted')
  }

  const getStatusColor = () => {
    if (error) return 'bg-red-500'
    if (isSpeaking) return 'bg-green-500'
    if (isActive) return 'bg-blue-500'
    if (isConnecting) return 'bg-yellow-500'
    return 'bg-gray-500'
  }

  const getStatusText = () => {
    if (error) return 'Error'
    if (isSpeaking) return 'AI Speaking'
    if (isActive) return 'Demo Active'
    if (isConnecting) return 'Connecting...'
    return 'Demo Ready'
  }

  // Simulate user speaking with intelligent responses
  const simulateUserMessage = (message: string) => {
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date()
    }
    
    setTranscript(prev => [...prev, userMessage])
    onTranscriptUpdate?.([...transcript, userMessage])
    
    // Generate intelligent AI response
    setTimeout(() => {
      setIsSpeaking(true)
      setTimeout(() => {
        setIsSpeaking(false)
        const aiResponse = {
          role: 'assistant',
          content: generateIntelligentResponse(message, transcript),
          timestamp: new Date()
        }
        setTranscript(prev => [...prev, aiResponse])
        onTranscriptUpdate?.([...transcript, userMessage, aiResponse])
      }, 2000)
    }, 500)
  }

  const generateIntelligentResponse = (userMessage: string, currentTranscript: any[]): string => {
    const message = userMessage.toLowerCase()
    const transcriptLength = currentTranscript.length
    
    // Interview setup flow
    if (assistantConfig.name?.includes('Setup') || assistantConfig.name?.includes('Interview Setup')) {
      if (message.includes('react') || message.includes('developer') || message.includes('engineer')) {
        return "Excellent choice! A React Developer position is very popular. What type of interview would you prefer - technical, behavioral, or a mixed approach?"
      }
      if (message.includes('technical')) {
        return "Perfect! Technical interviews are great for showcasing your skills. What's your experience level - entry, mid-level, senior, lead, or principal?"
      }
      if (message.includes('senior') || message.includes('mid') || message.includes('entry') || message.includes('lead')) {
        return "Great! Now, what specific technologies would you like to focus on? For example: JavaScript, React, Node.js, TypeScript, Redux, or any other tech stack?"
      }
      if (message.includes('javascript') || message.includes('typescript') || message.includes('node') || message.includes('redux') || message.includes('next')) {
        return "Perfect! That's a solid tech stack. How many questions would you like for this interview? I recommend between 5-20 questions for a good practice session."
      }
      if (message.includes('10') || message.includes('fifteen') || message.includes('20') || message.includes('5')) {
        return "Excellent! I have all the information I need. Let me generate your personalized interview with these specifications. This will include a mix of technical questions, coding challenges, and system design questions tailored to your level."
      }
      if (message.includes('ready') || message.includes('generate') || message.includes('create')) {
        return "Perfect! I'm now generating your personalized interview. This will take just a moment..."
      }
    }
    
    // Interview conducting flow
    if (assistantConfig.name?.includes('Interviewer') || assistantConfig.name?.includes('Professional Interviewer')) {
      if (message.includes('introduce') || message.includes('myself') || message.includes('name is')) {
        return "Thank you for that introduction! It's great to meet you. Let's start with our first technical question: Can you explain the difference between React functional components and class components?"
      }
      if (message.includes('functional') || message.includes('class') || message.includes('hooks') || message.includes('state')) {
        return "Very good explanation! Now let's move on to our next question: How would you handle state management in a large React application? What are the different approaches you could use?"
      }
      if (message.includes('state') || message.includes('redux') || message.includes('context') || message.includes('zustand')) {
        return "Excellent answer! For our next question: Can you walk me through how you would optimize the performance of a React application? What specific techniques would you use?"
      }
      if (message.includes('performance') || message.includes('optimize') || message.includes('memo') || message.includes('lazy')) {
        return "Great insights! Now let's talk about testing: How would you approach testing React components? What testing strategies and tools would you use?"
      }
      if (message.includes('test') || message.includes('jest') || message.includes('enzyme') || message.includes('testing library')) {
        return "Perfect! That covers our technical questions. Now let's discuss a behavioral scenario: Tell me about a time when you had to work with a difficult team member. How did you handle it?"
      }
      if (message.includes('difficult') || message.includes('team') || message.includes('conflict') || message.includes('challenge')) {
        return "That's a great example of conflict resolution! For our final question: Where do you see yourself in your career in the next 2-3 years, and how does this role fit into those plans?"
      }
      if (message.includes('career') || message.includes('future') || message.includes('goal') || message.includes('plan')) {
        return "Thank you for sharing that! That concludes our interview. You did very well - your technical knowledge is solid and your communication skills are excellent. Do you have any questions for me about the role or the company?"
      }
    }
    
    // Default responses based on context
    if (transcriptLength < 3) {
      return "That's interesting! Can you tell me more about that? I'd like to understand your experience better."
    }
    
    return "Thank you for that insight! Let's continue with our conversation. What else would you like to discuss?"
  }

  return (
    <Card className={cn("w-full max-w-2xl mx-auto", className)}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-3">
          <div className={cn(
            "w-3 h-3 rounded-full",
            getStatusColor(),
            isSpeaking && "voice-pulse"
          )} />
          <span>{getStatusText()}</span>
          <div className="flex items-center space-x-1 text-blue-600">
            <Zap className="w-4 h-4" />
            <span className="text-sm">Demo Mode</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Demo Mode Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-blue-600" />
            <div>
              <p className="text-blue-800 text-sm font-medium">Intelligent Demo Mode</p>
              <p className="text-blue-700 text-xs">Experience realistic voice conversations with AI-powered responses</p>
              <p className="text-blue-600 text-xs mt-1">Ready for Vapi API integration with correct key permissions</p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center space-x-4">
          {!isActive && !isConnecting && assistantId && (
            <Button
              onClick={startCall}
              size="lg"
              className="bg-green-600 hover:bg-green-700"
            >
              <Phone className="w-5 h-5 mr-2" />
              Start Interview
            </Button>
          )}
          
          {isActive && (
            <>
              <Button
                onClick={toggleMute}
                variant={isMuted ? "destructive" : "outline"}
                size="lg"
              >
                {isMuted ? <MicOff className="w-5 h-5 mr-2" /> : <Mic className="w-5 h-5 mr-2" />}
                {isMuted ? 'Unmute' : 'Mute'}
              </Button>
              
              <Button
                onClick={endCall}
                variant="destructive"
                size="lg"
              >
                <PhoneOff className="w-5 h-5 mr-2" />
                End Call
              </Button>
            </>
          )}
          
          {isConnecting && (
            <Button disabled size="lg">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
              Connecting...
            </Button>
          )}
        </div>

        {/* Interactive Demo Controls */}
        {isActive && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-md p-4">
            <p className="text-blue-800 text-sm mb-3 font-medium">
              🎯 Interactive Demo - Click buttons to simulate realistic conversation flow
            </p>
            <div className="grid grid-cols-2 gap-2">
              {assistantConfig.name?.includes('Setup') ? (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I want to practice for a React Developer position")}
                    className="hover:bg-blue-100"
                  >
                    React Developer
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I prefer technical interviews")}
                    className="hover:bg-blue-100"
                  >
                    Technical Interview
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I'm at a senior level")}
                    className="hover:bg-blue-100"
                  >
                    Senior Level
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("JavaScript, React, Node.js, TypeScript")}
                    className="hover:bg-blue-100"
                  >
                    Tech Stack
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I'd like 10 questions")}
                    className="hover:bg-blue-100"
                  >
                    10 Questions
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I'm ready to generate the interview")}
                    className="hover:bg-blue-100"
                  >
                    Generate Interview
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("Let me introduce myself")}
                    className="hover:bg-blue-100"
                  >
                    Introduction
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("Functional components use hooks for state management")}
                    className="hover:bg-blue-100"
                  >
                    Technical Answer
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I would use Redux for complex state management")}
                    className="hover:bg-blue-100"
                  >
                    State Management
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I use React.memo and useMemo for optimization")}
                    className="hover:bg-blue-100"
                  >
                    Performance
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I handled it by listening and finding common ground")}
                    className="hover:bg-blue-100"
                  >
                    Behavioral
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => simulateUserMessage("I want to become a tech lead in 2-3 years")}
                    className="hover:bg-blue-100"
                  >
                    Career Goals
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Transcript */}
        {transcript.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-medium text-gray-900">Conversation</h3>
            <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto space-y-3">
              {transcript.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    "p-3 rounded-lg text-sm",
                    message.role === 'user'
                      ? "bg-blue-100 ml-8"
                      : "bg-gray-100 mr-8"
                  )}
                >
                  <div className="font-medium text-xs text-gray-600 mb-1">
                    {message.role === 'user' ? 'You' : 'AI Interviewer'}
                  </div>
                  <div>{message.content}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Speaking Indicator */}
        {isSpeaking && (
          <div className="flex items-center justify-center space-x-2 text-blue-600">
            <Volume2 className="w-4 h-4" />
            <span className="text-sm">AI is speaking...</span>
          </div>
        )}

        {/* Call Info */}
        {currentCall && (
          <div className="text-xs text-gray-500 text-center">
            Demo Call ID: {currentCall.id} | Status: {currentCall.status} | Mode: Intelligent Demo
          </div>
        )}
      </CardContent>
    </Card>
  )
}
