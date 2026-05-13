import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  const { data: actions, error } = await supabaseAdmin
    .from('rerouting_actions')
    .select(`
      *,
      original_supplier:suppliers!rerouting_actions_original_supplier_id_fkey (
        name,
        location
      ),
      alternative_supplier:suppliers!rerouting_actions_alternative_supplier_id_fkey (
        name,
        location
      )
    `)
    .order('executed_at', { ascending: false })
    .limit(20)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ actions })
}