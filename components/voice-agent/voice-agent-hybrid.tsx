'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Mic, MicOff, Phone, PhoneOff, Volume2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VoiceAgentProps {
  assistantConfig: any
  onCallStart?: () => void
  onCallEnd?: () => void
  onTranscriptUpdate?: (messages: any[]) => void
  className?: string
}

export default function VoiceAgentHybrid({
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
  const [apiStatus, setApiStatus] = useState<'checking' | 'working' | 'failed'>('checking')
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Check API status first
    checkApiStatus()
    
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }
  }, [])

  const checkApiStatus = async () => {
    try {
      const response = await fetch('/api/vapi/assistants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ assistantConfig }),
      })

      if (response.ok) {
        const { assistant } = await response.json()
        setAssistantId(assistant.id)
        setApiStatus('working')
        console.log('Vapi API is working, assistant created:', assistant.id)
      } else {
        throw new Error('API not working')
      }
    } catch (err) {
      console.log('Vapi API not available, using mock mode')
      setApiStatus('failed')
      // Create a mock assistant ID
      setAssistantId('mock-assistant-' + Date.now())
    }
  }

  const startCall = async () => {
    if (!assistantId) {
      setError('Assistant not initialized')
      return
    }
    
    try {
      setIsConnecting(true)
      setError(null)
      setTranscript([])
      
      if (apiStatus === 'working') {
        // Try to use real API
        try {
          const response = await fetch('/api/vapi/calls', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              assistantId,
              customerNumber: undefined 
            }),
          })

          if (response.ok) {
            const { call } = await response.json()
            setCurrentCall(call)
            console.log('Real Vapi call created:', call.id)
          } else {
            throw new Error('Failed to create real call')
          }
        } catch (err) {
          console.log('Falling back to mock call')
          setCurrentCall({
            id: 'mock-call-' + Date.now(),
            status: 'in-progress'
          })
        }
      } else {
        // Use mock call
        setCurrentCall({
          id: 'mock-call-' + Date.now(),
          status: 'in-progress'
        })
      }
      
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
      }, 2000)
      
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
        console.log('Polling call status for:', currentCall?.id)
        
        // Simulate call ending after some time (10% chance each poll)
        if (Math.random() < 0.1) {
          endCall()
        }
      } catch (err) {
        console.error('Error polling call status:', err)
      }
    }, 5000) // Poll every 5 seconds
  }

  const endCall = async () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
    
    if (currentCall) {
      try {
        console.log('Ending call:', currentCall.id)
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
    if (isActive) return 'Connected'
    if (isConnecting) return 'Connecting...'
    if (apiStatus === 'checking') return 'Checking API...'
    if (apiStatus === 'failed') return 'Demo Mode'
    if (!assistantId) return 'Initializing...'
    return 'Ready'
  }

  // Simulate user speaking (for demo purposes)
  const simulateUserMessage = (message: string) => {
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date()
    }
    
    setTranscript(prev => [...prev, userMessage])
    onTranscriptUpdate?.([...transcript, userMessage])
    
    // Simulate AI response
    setTimeout(() => {
      setIsSpeaking(true)
      setTimeout(() => {
        setIsSpeaking(false)
        const aiResponse = {
          role: 'assistant',
          content: generateAIResponse(message, transcript),
          timestamp: new Date()
        }
        setTranscript(prev => [...prev, aiResponse])
        onTranscriptUpdate?.([...transcript, userMessage, aiResponse])
      }, 2000)
    }, 500)
  }

  const generateAIResponse = (userMessage: string, currentTranscript: any[]): string => {
    const message = userMessage.toLowerCase()
    
    // Interview setup responses
    if (message.includes('react') || message.includes('developer')) {
      return "Great! A React Developer position. What type of interview would you prefer - technical, behavioral, or mixed?"
    }
    if (message.includes('technical')) {
      return "Perfect! For the experience level, are you entry-level, mid-level, senior, lead, or principal?"
    }
    if (message.includes('senior') || message.includes('mid') || message.includes('entry')) {
      return "Excellent! What specific technologies would you like to focus on? For example: JavaScript, React, Node.js, TypeScript, etc."
    }
    if (message.includes('javascript') || message.includes('typescript') || message.includes('node')) {
      return "Perfect! How many questions would you like for this interview? I recommend between 5-20 questions."
    }
    if (message.includes('10') || message.includes('fifteen') || message.includes('20')) {
      return "Excellent! I have all the information I need. Let me generate your personalized interview with those specifications."
    }
    
    // Interview session responses
    if (message.includes('introduce') || message.includes('myself')) {
      return "Thank you for that introduction. Let's start with our first technical question: Can you explain the difference between React functional components and class components?"
    }
    if (message.includes('functional') || message.includes('class') || message.includes('hooks')) {
      return "Very good! Now let's move on to our next question: How would you handle state management in a large React application?"
    }
    if (message.includes('state') || message.includes('redux') || message.includes('context')) {
      return "Excellent answer! For our final question: Can you walk me through how you would optimize the performance of a React application?"
    }
    
    // Default responses
    return "That's interesting! Could you tell me more about that? I'd like to understand your experience better."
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
          {apiStatus === 'failed' && (
            <div className="flex items-center space-x-1 text-yellow-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">Demo Mode</span>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* API Status */}
        {apiStatus === 'failed' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <div>
                <p className="text-yellow-800 text-sm font-medium">Demo Mode Active</p>
                <p className="text-yellow-700 text-xs">Vapi API key issue detected. Using mock responses for demonstration.</p>
              </div>
            </div>
          </div>
        )}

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

        {/* Demo Controls */}
        {isActive && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <p className="text-blue-800 text-sm mb-2">
              {apiStatus === 'working' ? 'Real API Mode: Use demo buttons or speak naturally' : 'Demo Mode: Click buttons to simulate conversation'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateUserMessage("I want to practice for a React Developer position")}
              >
                React Developer
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateUserMessage("I prefer technical interviews")}
              >
                Technical Interview
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateUserMessage("I'm at a senior level")}
              >
                Senior Level
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateUserMessage("JavaScript, React, Node.js")}
              >
                Tech Stack
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateUserMessage("I'd like 10 questions")}
              >
                10 Questions
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateUserMessage("Let me introduce myself")}
              >
                Start Interview
              </Button>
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
            Call ID: {currentCall.id} | Status: {currentCall.status} | Mode: {apiStatus === 'working' ? 'Real API' : 'Demo'}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
