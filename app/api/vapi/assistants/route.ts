import { NextRequest, NextResponse } from 'next/server'
import { createVapiClient, VAPI_ASSISTANT_CONFIGS } from '@/lib/vapi-real'

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.VAPI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Vapi API key not configured' },
        { status: 500 }
      )
    }

    const client = createVapiClient(apiKey)
    const assistants = await client.listAssistants()
    
    return NextResponse.json({ assistants })
  } catch (error: any) {
    console.error('Error fetching assistants:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch assistants' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.VAPI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Vapi API key not configured' },
        { status: 500 }
      )
    }

    const { assistantConfig } = await request.json()
    const client = createVapiClient(apiKey)
    
    // Try to find existing assistant with the same name
    const assistants = await client.listAssistants()
    let assistant = assistants.find((a: any) => a.name === assistantConfig.name)
    
    if (!assistant) {
      // Create new assistant
      assistant = await client.createAssistant(assistantConfig)
    }
    
    return NextResponse.json({ assistant })
  } catch (error: any) {
    console.error('Error creating/finding assistant:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create assistant' },
      { status: 500 }
    )
  }
}
