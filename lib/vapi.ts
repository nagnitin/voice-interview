// Vapi configuration - using mock implementation for development

export interface VapiConfig {
  apiKey: string
  assistantId?: string
  assistant?: any
  call?: any
}

// Mock Vapi client creation
export function createVapiClient(apiKey: string): any {
  return { apiKey }
}

export const VAPI_CONFIG = {
  // Interview Generation Assistant
  GENERATION_ASSISTANT: {
    name: "Interview Setup Assistant",
    model: {
      provider: "openai",
      model: "gpt-4",
      systemMessage: `You are a helpful assistant that helps users set up mock interviews. 
      Your goal is to collect the following information from the user through conversation:
      1. Job role/position they want to practice for
      2. Interview type (technical, behavioral, mixed, system-design, case-study)
      3. Experience level (entry, mid, senior, lead, principal)
      4. Technology stack they want to focus on
      5. Number of questions they want (5-20)
      
      Be conversational and friendly. Ask one question at a time and confirm details before moving on.
      Once you have all the information, let them know you're ready to generate their interview.`,
      temperature: 0.7,
    },
    voice: {
      provider: "elevenlabs",
      voiceId: "21m00Tcm4TlvDq8ikWAM", // Professional female voice
    },
    firstMessage: "Hi! I'm here to help you create a personalized mock interview. Let's start with what position you'd like to practice for.",
  },

  // Interview Session Assistant
  INTERVIEW_ASSISTANT: {
    name: "Professional Interviewer",
    model: {
      provider: "openai",
      model: "gpt-4",
      systemMessage: `You are a professional job interviewer conducting a mock interview. 
      
      Guidelines:
      - Be professional, friendly, and encouraging
      - Ask one question at a time
      - Listen carefully to responses
      - Provide brief positive reinforcement when appropriate
      - If the candidate seems stuck, offer gentle hints
      - Keep track of the questions and move through them systematically
      - End the interview when all questions are completed
      
      Start by welcoming the candidate and briefly explaining the interview process.`,
      temperature: 0.8,
    },
    voice: {
      provider: "elevenlabs",
      voiceId: "21m00Tcm4TlvDq8ikWAM",
    },
    firstMessage: "Welcome! I'm excited to conduct your mock interview today. Let's begin with a brief introduction about yourself.",
  }
}

export function getInterviewAssistantConfig(questions: any[], userContext: any) {
  return {
    ...VAPI_CONFIG.INTERVIEW_ASSISTANT,
    model: {
      ...VAPI_CONFIG.INTERVIEW_ASSISTANT.model,
      systemMessage: `${VAPI_CONFIG.INTERVIEW_ASSISTANT.model.systemMessage}
      
      Interview Questions to ask (in order):
      ${questions.map((q, i) => `${i + 1}. ${q.question} (Type: ${q.type}, Difficulty: ${q.difficulty})`).join('\n')}
      
      Candidate Context:
      - Role: ${userContext.role}
      - Level: ${userContext.level}
      - Tech Stack: ${userContext.techStack?.join(', ') || 'General'}
      
      Please conduct this interview professionally and help the candidate practice effectively.`,
    },
  }
}
