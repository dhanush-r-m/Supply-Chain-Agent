import { NextResponse } from 'next/server'
import { runSupplierDiscoveryAgent } from '@/lib/agents/supplierAgent'

export async function POST() {
  try {
    const result = await runSupplierDiscoveryAgent()
    return NextResponse.json({
      success: true,
      processed: result.processed,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}