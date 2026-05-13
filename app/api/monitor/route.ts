import { NextResponse } from 'next/server'
import { runMonitorAgent } from '@/lib/agents/monitorAgent'

export async function POST() {
  try {
    console.log('Monitor Agent triggered...')
    const result = await runMonitorAgent()

    return NextResponse.json({
      success: true,
      checked: result.checked,
      disruptions: result.disruptions,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Monitor error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'Monitor Agent ready',
    message: 'Send POST request to trigger monitoring'
  })
}