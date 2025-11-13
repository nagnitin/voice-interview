'use client'

import { useState, useEffect, useRef } from 'react'
import { Vapi } from '@/lib/vapi-mock'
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

export default function VoiceAgent({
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
  
  const vapiRef = useRef<Vapi | null>(null)

  useEffect(() => {
    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_API_KEY || '')
    vapiRef.current = vapi

    // Event listeners
    vapi.on('call-start', () => {
      setIsActive(true)
      setIsConnecting(false)
      setError(null)
      onCallStart?.()
    })

    vapi.on('call-end', () => {
      setIsActive(false)
      setIsConnecting(false)
      onCallEnd?.()
    })

    vapi.on('speech-start', () => {
      setIsSpeaking(true)
    })

    vapi.on('speech-end', () => {
      setIsSpeaking(false)
    })

    vapi.on('message', (message) => {
      setTranscript(prev => [...prev, message])
      onTranscriptUpdate?.([...transcript, message])
    })

    vapi.on('error', (error) => {
      console.error('Vapi error:', error)
      setError(error.message || 'An error occurred')
      setIsConnecting(false)
      setIsActive(false)
    })

    return () => {
      vapi.destroy()
    }
  }, [])

  const startCall = async () => {
    if (!vapiRef.current) return
    
    try {
      setIsConnecting(true)
      setError(null)
      setTranscript([])
      
      await vapiRef.current.start({
        assistant: assistantConfig,
      })
    } catch (err: any) {
      console.error('Error starting call:', err)
      setError(err.message || 'Failed to start call')
      setIsConnecting(false)
    }
  }

  const endCall = () => {
    if (vapiRef.current && isActive) {
      vapiRef.current.stop()
    }
  }

  const toggleMute = () => {
    if (vapiRef.current) {
      if (isMuted) {
        vapiRef.current.unmute()
      } else {
        vapiRef.current.mute()
      }
      setIsMuted(!isMuted)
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
    return 'Ready'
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
        {/* Controls */}
        <div className="flex justify-center space-x-4">
          {!isActive && !isConnecting && (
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
      </CardContent>
    </Card>
  )
}
