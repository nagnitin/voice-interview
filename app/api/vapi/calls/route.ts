import { NextRequest, NextResponse } from 'next/server'
import { createVapiClient } from '@/lib/vapi-real'

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.VAPI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Vapi API key not configured' },
        { status: 500 }
      )
    }

    const { assistantId, customerNumber } = await request.json()
    const client = createVapiClient(apiKey)
    
    const call = await client.createCall(assistantId, customerNumber)
    
    return NextResponse.json({ call })
  } catch (error: any) {
    console.error('Error creating call:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create call' },
      { status: 500 }
    )
  }
}
