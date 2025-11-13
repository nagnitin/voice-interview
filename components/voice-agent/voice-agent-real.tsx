'use client'

import { useState, useEffect, useRef } from 'react'
import Vapi from '@vapi-ai/web'
import { VapiCall, VapiAssistant } from '@/lib/vapi-real'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Mic, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VoiceAgentProps {
  assistantConfig: any
  onCallStart?: () => void
  onCallEnd?: () => void
  onTranscriptUpdate?: (messages: any[]) => void
  className?: string
}

export default function VoiceAgentReal({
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
  const [currentCall, setCurrentCall] = useState<VapiCall | null>(null)
  const [assistantId, setAssistantId] = useState<string | null>(null)
  const [microphoneAccess, setMicrophoneAccess] = useState<'unknown' | 'granted' | 'denied'>('unknown')
  
  const vapiRef = useRef<Vapi | null>(null)

  useEffect(() => {
    // Initialize Vapi Web SDK
    initializeVapi()
    
    // Check microphone permissions on mount
    checkMicrophonePermissions()

    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop()
      }
    }
  }, [])

  const checkMicrophonePermissions = async () => {
    try {
      // Check if we can query permissions
      if (navigator.permissions) {
        const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName })
        setMicrophoneAccess(permissionStatus.state === 'granted' ? 'granted' : 'denied')
        
        permissionStatus.onchange = () => {
          setMicrophoneAccess(permissionStatus.state === 'granted' ? 'granted' : 'denied')
        }
      }
    } catch (error) {
      console.log('Could not check microphone permissions:', error)
      setMicrophoneAccess('unknown')
    }
  }

  const initializeVapi = async () => {
    try {
      // Check if we have a public API key for client-side operations
      const publicKey = process.env.NEXT_PUBLIC_VAPI_API_KEY
      
      if (!publicKey) {
        // No public key available, use mock implementation
        console.log('No public API key available - using mock voice implementation')
        vapiRef.current = null
        return
      }
      
      // Initialize Vapi Web SDK with public key
      vapiRef.current = new Vapi(publicKey)
      
      // Set up event listeners
      vapiRef.current.on('call-start', () => {
        console.log('Call started')
        setIsActive(true)
        setIsConnecting(false)
        onCallStart?.()
      })

      vapiRef.current.on('call-end', () => {
        console.log('Call ended')
        setIsActive(false)
        setIsSpeaking(false)
        onCallEnd?.()
      })

      vapiRef.current.on('speech-start', () => {
        console.log('AI started speaking')
        setIsSpeaking(true)
      })

      vapiRef.current.on('speech-end', () => {
        console.log('AI finished speaking')
        setIsSpeaking(false)
      })

      vapiRef.current.on('message', (message: any) => {
        console.log('Message received:', message)
        setTranscript(prev => [...prev, message])
        onTranscriptUpdate?.(transcript.concat(message))
      })

      vapiRef.current.on('error', (error: any) => {
        console.error('Vapi error:', error)
        
        // Handle specific error types
        if (error.errorMsg === 'Meeting has ended') {
          console.log('Meeting ended - this might be normal if the call completed')
          setIsActive(false)
          setIsSpeaking(false)
          onCallEnd?.()
          return
        }
        
        setError(`Vapi error: ${error.message || error.errorMsg || JSON.stringify(error)}`)
      })

      setError(null)
      console.log('Vapi Web SDK initialized successfully')
    } catch (err: any) {
      console.error('Error initializing Vapi:', err)
      setError(`Failed to initialize Vapi: ${err.message}`)
    }
  }

  const startCall = async () => {
    // If we don't have a valid Vapi instance, use mock implementation
    if (!vapiRef.current) {
      console.log('Using mock voice implementation')
      setIsConnecting(true)
      setError('Using mock voice implementation for demonstration. Real Vapi integration requires a public API key.')
      
      // Start mock voice implementation
      setIsActive(true)
      setIsConnecting(false)
      onCallStart?.()
      
      // Simulate initial greeting
      setTimeout(() => {
        const greeting = {
          role: 'assistant',
          content: assistantConfig.firstMessage || 'Hello! I\'m ready to help you with your interview.',
          timestamp: new Date()
        }
        setTranscript([greeting])
        onTranscriptUpdate?.([greeting])
      }, 1000)
      
      return
    }
    
    try {
      setIsConnecting(true)
      setError(null)
      setTranscript([])
      
      // Request microphone permission first
      console.log('Requesting microphone permission...')
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          } 
        })
        console.log('Microphone access granted')
        setMicrophoneAccess('granted')
        
        // Stop the stream as we just needed permission
        stream.getTracks().forEach(track => track.stop())
      } catch (micError: any) {
        console.error('Microphone access denied:', micError)
        setMicrophoneAccess('denied')
        setError('Microphone access is required for voice conversations. Please allow microphone access and try again.')
        setIsConnecting(false)
        return
      }
      
      // First, create the assistant using server-side API
      console.log('Creating assistant server-side...')
      try {
        const response = await fetch('/api/vapi/assistants', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ assistantConfig }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to create assistant')
        }

        const { assistant } = await response.json()
        setAssistantId(assistant.id)
        console.log('Assistant created with ID:', assistant.id)
        
        // Now start the call with the assistant ID
        await vapiRef.current.start(assistant.id)
        console.log('Call started with Vapi Web SDK using assistant ID')
        
      } catch (vapiError: any) {
        console.error('Vapi error:', vapiError)
        
        // Check if it's a permissions error
        if (vapiError.error && vapiError.error.message && vapiError.error.message.includes('403')) {
          console.log('Vapi permissions error - falling back to mock implementation')
          setError('Vapi Web SDK requires proper permissions. Currently using mock voice implementation for demonstration.')
        } else if (vapiError.error && vapiError.error.message && vapiError.error.message.includes('401')) {
          console.log('Vapi authentication failed - falling back to mock implementation')
          setError('Vapi Web SDK requires a public API key for client-side operations. Currently using mock voice implementation for demonstration.')
        } else {
          console.log('Vapi error - falling back to mock implementation')
          setError('Vapi Web SDK error. Using mock voice implementation for demonstration.')
        }
        
        // Start mock voice implementation
        setIsActive(true)
        setIsConnecting(false)
        onCallStart?.()
        
        // Simulate initial greeting
        setTimeout(() => {
          const greeting = {
            role: 'assistant',
            content: assistantConfig.firstMessage || 'Hello! I\'m ready to help you with your interview.',
            timestamp: new Date()
          }
          setTranscript([greeting])
          onTranscriptUpdate?.([greeting])
        }, 1000)
        
        return
      }
      
    } catch (err: any) {
      console.error('Error starting call:', err)
      setError(`Failed to start call: ${err.message}`)
      setIsConnecting(false)
    }
  }

  const endCall = async () => {
    if (vapiRef.current) {
      try {
        await vapiRef.current.stop()
        console.log('Call ended with Vapi Web SDK')
      } catch (err) {
        console.error('Error ending call:', err)
      }
    } else {
      console.log('Ending mock voice call')
    }
    
    setIsActive(false)
    setCurrentCall(null)
    setIsSpeaking(false)
    onCallEnd?.()
  }

  const toggleMute = () => {
    if (vapiRef.current) {
      if (isMuted) {
        vapiRef.current.setMuted(false)
        setIsMuted(false)
        console.log('Microphone unmuted')
      } else {
        vapiRef.current.setMuted(true)
        setIsMuted(true)
        console.log('Microphone muted')
      }
    } else {
      // Mock implementation - just toggle the mute state
      setIsMuted(!isMuted)
      console.log(`Microphone ${isMuted ? 'unmuted' : 'muted'} (mock)`)
    }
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
          content: `Thank you for saying "${message}". This is a simulated response. In a real implementation, this would be processed by the AI assistant.`,
          timestamp: new Date()
        }
        setTranscript(prev => [...prev, aiResponse])
        onTranscriptUpdate?.([...transcript, userMessage, aiResponse])
      }, 2000)
    }, 500)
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
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
            {/* Microphone Status */}
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Mic className={`w-4 h-4 ${microphoneAccess === 'granted' ? 'text-green-600' : microphoneAccess === 'denied' ? 'text-red-600' : 'text-yellow-600'}`} />
              <span className={`text-sm ${microphoneAccess === 'granted' ? 'text-green-600' : microphoneAccess === 'denied' ? 'text-red-600' : 'text-yellow-600'}`}>
                {microphoneAccess === 'granted' ? 'Microphone Access Granted' : 
                 microphoneAccess === 'denied' ? 'Microphone Access Denied' : 
                 'Microphone Access Unknown'}
              </span>
            </div>

            {/* Controls */}
            <div className="flex justify-center space-x-4">
              {!isActive && !isConnecting && vapiRef.current && (
                <Button
                  onClick={startCall}
                  size="lg"
                  className="bg-green-600 hover:bg-green-700"
                  disabled={microphoneAccess === 'denied'}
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
            <p className="text-blue-800 text-sm mb-2">Demo Mode: Simulate user messages</p>
            <div className="flex space-x-2">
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
                Technical
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => simulateUserMessage("I'm at a senior level")}
              >
                Senior Level
              </Button>
            </div>
          </div>
        )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-red-800 text-sm">{error}</p>
                {microphoneAccess === 'denied' && (
                  <div className="mt-2 text-xs text-red-600">
                    <p>To enable voice conversations:</p>
                    <ol className="list-decimal list-inside mt-1 space-y-1">
                      <li>Click the microphone icon in your browser's address bar</li>
                      <li>Select "Allow" for microphone access</li>
                      <li>Refresh the page and try again</li>
                    </ol>
                  </div>
                )}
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
            Call ID: {currentCall.id} | Status: {currentCall.status}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
