import { NextRequest, NextResponse } from 'next/server'
import { runMemoryLearningAgent, searchSupplyChainMemory } from '@/lib/agents/memoryLearningAgent'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))

    if (body.query) {
      const answer = await searchSupplyChainMemory(body.query)
      return NextResponse.json({ answer })
    }

    const result = await runMemoryLearningAgent()
    return NextResponse.json({
      success: true,
      stored: result.stored,
      patterns: result.patterns,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}