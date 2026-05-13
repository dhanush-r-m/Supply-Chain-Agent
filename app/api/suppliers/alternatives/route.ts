import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const supplierId = searchParams.get('supplier_id')

  if (!supplierId) {
    return NextResponse.json(
      { error: 'supplier_id required' },
      { status: 400 }
    )
  }

  // Get original supplier category
  const { data: original } = await supabaseAdmin
    .from('suppliers')
    .select('category, cost_per_unit')
    .eq('id', supplierId)
    .single()

  if (!original) {
    return NextResponse.json({ alternatives: [] })
  }

  // Find alternatives in same category
  const { data: alternatives } = await supabaseAdmin
    .from('suppliers')
    .select('*')
    .eq('category', original.category)
    .eq('is_active', true)
    .neq('id', supplierId)
    .order('reliability_score', { ascending: false })
  // After fetching alternatives add this:
const seen = new Set()
const unique = (alternatives || []).filter(s => {
  if (seen.has(s.id)) return false
  seen.add(s.id)
  return true
})

return NextResponse.json({
  alternatives: unique,
  original_cost: original.cost_per_unit,
})
  return NextResponse.json({
    alternatives: alternatives || [],
    original_cost: original.cost_per_unit,
  })
}