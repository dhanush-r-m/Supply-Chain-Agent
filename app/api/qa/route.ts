import { NextRequest, NextResponse } from 'next/server'
import { runQAAgent } from '@/lib/agents/qaAgent'

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json()
    if (!question) {
      return NextResponse.json({ error: 'Question required' }, { status: 400 })
    }
    const answer = await runQAAgent(question)
    return NextResponse.json({ answer })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}