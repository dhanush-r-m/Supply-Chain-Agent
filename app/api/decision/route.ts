import { NextResponse } from 'next/server'
import { runDecisionAgent } from '@/lib/agents/decisionAgent'

export async function POST() {
  try {
    console.log('🎯 Decision Agent triggered...')
    const results = await runDecisionAgent()

    const summary = {
      total: results.length,
      rerouted: results.filter(r => r.action === 'reroute').length,
      review: results.filter(r => r.action === 'review').length,
      monitoring: results.filter(r => r.action === 'monitor').length,
    }

    return NextResponse.json({
      success: true,
      summary,
      results,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Decision error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}