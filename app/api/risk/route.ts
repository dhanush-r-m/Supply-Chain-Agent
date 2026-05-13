import { NextResponse } from 'next/server'
import { runRiskScoringAgent } from '@/lib/agents/riskAgent'

export async function POST() {
  try {
    console.log('Risk Scoring Agent triggered...')
    const result = await runRiskScoringAgent()

    return NextResponse.json({
      success: true,
      summary: result.summary,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Risk scoring error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'Risk Scoring Agent ready',
    message: 'Send POST request to trigger analysis',
  })
}