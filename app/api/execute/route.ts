import { NextResponse } from 'next/server'
import { runExecutionAgent } from '@/lib/agents/executionAgent'

export async function POST() {
  try {
    console.log('⚡ Execution Agent triggered...')
    const result = await runExecutionAgent()

    return NextResponse.json({
      success: true,
      executed: result.executed,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Execution error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}