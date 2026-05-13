import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST() {
  const { error } = await supabaseAdmin
    .from('alerts')
    .update({ status: 'read' })
    .eq('status', 'unread')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}