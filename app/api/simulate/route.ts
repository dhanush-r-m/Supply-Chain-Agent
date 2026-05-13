import { NextRequest, NextResponse } from 'next/server'
import { runSimulation } from '@/lib/agents/simulationAgent'

export async function POST(req: NextRequest) {
  try {
    const { scenario } = await req.json()

    if (!scenario) {
      return NextResponse.json(
        { error: 'Scenario is required' },
        { status: 400 }
      )
    }

    console.log('Running simulation:', scenario)
    const result = await runSimulation(scenario)

    return NextResponse.json({
      success: true,
      result,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Simulation error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}