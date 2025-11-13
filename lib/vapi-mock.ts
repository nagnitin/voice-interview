// Mock Vapi implementation for development
// Replace this with actual Vapi SDK when available

export class Vapi {
  private apiKey: string
  private callbacks: { [key: string]: Function[] } = {}
  private isActive = false
  private isConnecting = false

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  on(event: string, callback: Function) {
    if (!this.callbacks[event]) {
      this.callbacks[event] = []
    }
    this.callbacks[event].push(callback)
  }

  async start(config: any) {
    this.isConnecting = true
    
    // Simulate connection delay
    setTimeout(() => {
      this.isConnecting = false
      this.isActive = true
      this.trigger('call-start')
      
      // Simulate AI greeting
      setTimeout(() => {
        this.trigger('message', {
          role: 'assistant',
          content: 'Hello! I\'m ready to help you set up your interview. What position would you like to practice for?',
          timestamp: new Date()
        })
      }, 1000)
    }, 2000)
  }

  stop() {
    this.isActive = false
    this.trigger('call-end')
  }

  mute() {
    console.log('Microphone muted')
  }

  unmute() {
    console.log('Microphone unmuted')
  }

  destroy() {
    this.callbacks = {}
    this.isActive = false
    this.isConnecting = false
  }

  private trigger(event: string, data?: any) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data))
    }
  }

  // Simulate user speaking
  simulateUserMessage(message: string) {
    this.trigger('message', {
      role: 'user',
      content: message,
      timestamp: new Date()
    })
    
    // Simulate AI response
    setTimeout(() => {
      this.trigger('speech-start')
      setTimeout(() => {
        this.trigger('speech-end')
        this.trigger('message', {
          role: 'assistant',
          content: `Thank you for saying "${message}". This is a mock response. In a real implementation, this would be processed by the AI.`,
          timestamp: new Date()
        })
      }, 2000)
    }, 500)
  }
}
