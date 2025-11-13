// Real Vapi implementation using REST API
// Since the web SDK is not available, we'll use the REST API directly

export interface VapiCall {
  id: string
  status: 'queued' | 'ringing' | 'in-progress' | 'forwarding' | 'ended'
  assistantId?: string
  customer?: {
    number: string
  }
  createdAt: string
  endedAt?: string
}

export interface VapiAssistant {
  id: string
  name: string
  model: {
    provider: string
    model: string
    systemMessage: string
    temperature: number
  }
  voice: {
    provider: string
    voiceId: string
  }
  firstMessage?: string
  firstMessageMode?: string
  endCallMessage?: string
  endCallPhrases?: string[]
  recordingEnabled?: boolean
  silenceTimeoutSeconds?: number
  responseDelaySeconds?: number
  llmRequestDelaySeconds?: number
  backgroundSound?: string
  maxDurationSeconds?: number
}

export class VapiClient {
  private apiKey: string
  private baseUrl = 'https://api.vapi.ai'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }))
      throw new Error(`Vapi API error: ${error.message || response.statusText}`)
    }

    return response.json()
  }

  // Create an assistant
  async createAssistant(assistant: Omit<VapiAssistant, 'id'>): Promise<VapiAssistant> {
    return this.makeRequest('/assistant', {
      method: 'POST',
      body: JSON.stringify(assistant),
    })
  }

  // Get an assistant by ID
  async getAssistant(assistantId: string): Promise<VapiAssistant> {
    return this.makeRequest(`/assistant/${assistantId}`)
  }

  // Create a web-based call (for browser voice)
  async createCall(assistantId: string, customerNumber?: string): Promise<VapiCall> {
    // For web-based voice applications, we don't actually need to create a "call" 
    // in the traditional sense. Instead, we'll simulate a call object that the
    // client-side can use to connect to the assistant.
    
    const callData: any = {
      id: `web-call-${Date.now()}`,
      assistantId,
      type: 'web',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      // Simulate a web call object
      customer: customerNumber ? { number: customerNumber } : undefined,
    }

    // Return the simulated call object directly
    // In a real implementation, you might use Vapi's Web SDK client-side
    return Promise.resolve(callData)
  }

  // Get call details
  async getCall(callId: string): Promise<VapiCall> {
    return this.makeRequest(`/call/${callId}`)
  }

  // End a call
  async endCall(callId: string): Promise<VapiCall> {
    return this.makeRequest(`/call/${callId}/end`, {
      method: 'POST',
    })
  }

  // Get call logs
  async getCallLogs(callId: string): Promise<any> {
    return this.makeRequest(`/call/${callId}/logs`)
  }

  // List assistants
  async listAssistants(): Promise<VapiAssistant[]> {
    const response = await this.makeRequest('/assistant')
    return response.data || response
  }

  // Update an assistant
  async updateAssistant(assistantId: string, updates: Partial<VapiAssistant>): Promise<VapiAssistant> {
    return this.makeRequest(`/assistant/${assistantId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    })
  }

  // Delete an assistant
  async deleteAssistant(assistantId: string): Promise<void> {
    await this.makeRequest(`/assistant/${assistantId}`, {
      method: 'DELETE',
    })
  }
}

// Create a global Vapi client instance
export function createVapiClient(apiKey: string): VapiClient {
  return new VapiClient(apiKey)
}

// Default configurations for different assistant types
export const VAPI_ASSISTANT_CONFIGS = {
  INTERVIEW_SETUP: {
    name: "Interview Setup Assistant",
    model: {
      provider: "openai",
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant that helps users set up mock interviews. 
          Your goal is to collect the following information from the user through conversation:
          1. Job role/position they want to practice for
          2. Interview type (technical, behavioral, mixed, system-design, case-study)
          3. Experience level (entry, mid, senior, lead, principal)
          4. Technology stack they want to focus on
          5. Number of questions they want (5-20)
          
          Be conversational and friendly. Ask one question at a time and confirm details before moving on.
          Once you have all the information, let them know you're ready to generate their interview.`
        }
      ],
      temperature: 0.7,
    },
    voice: {
      provider: "openai",
      voiceId: "alloy", // OpenAI voice
    },
    firstMessage: "Hi! I'm here to help you create a personalized mock interview. Let's start with what position you'd like to practice for.",
    firstMessageMode: "assistant-speaks-first",
    recordingEnabled: true,
    silenceTimeoutSeconds: 60, // Increased timeout
    responseDelaySeconds: 2, // Increased delay
    maxDurationSeconds: 600, // 10 minutes
    endCallPhrases: ["goodbye", "bye", "end call", "hang up", "finish"],
    endCallMessage: "Thank you for using our interview preparation service. Good luck with your interview!"
  },

  INTERVIEW_CONDUCTOR: {
    name: "Professional Interviewer",
    model: {
      provider: "openai",
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a professional job interviewer conducting a mock interview. 
          
          Guidelines:
          - Be professional, friendly, and encouraging
          - Ask one question at a time
          - Listen carefully to responses
          - Provide brief positive reinforcement when appropriate
          - If the candidate seems stuck, offer gentle hints
          - Keep track of the questions and move through them systematically
          - End the interview when all questions are completed
          - Help students if they get stuck
          
          Start by welcoming the candidate and briefly explaining the interview process.`
        }
      ],
      temperature: 0.8,
    },
    voice: {
      provider: "openai",
      voiceId: "alloy",
    },
    firstMessage: "Welcome! I'm excited to conduct your mock interview today. Let's begin with a brief introduction about yourself.",
    firstMessageMode: "assistant-speaks-first",
    recordingEnabled: true,
    silenceTimeoutSeconds: 60, // Increased timeout
    responseDelaySeconds: 2, // Increased delay
    maxDurationSeconds: 1800, // 30 minutes
    endCallPhrases: ["goodbye", "bye", "end call", "hang up", "finish", "thank you"],
    endCallMessage: "Thank you for the interview. We'll review your responses and provide feedback shortly. Good luck!"
  }
}
