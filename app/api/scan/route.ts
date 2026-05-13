import { NextResponse } from 'next/server'
import { runSupplyChainGraph } from '@/lib/graph'

export async function POST() {
  try {
    console.log('🚀 Full supply chain scan starting...')
    const result = await runSupplyChainGraph()

    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Scan error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}