import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    // Fetch counts from all tables
    const [suppliers, orders, disruptions, alerts] = await Promise.all([
      supabase.from('suppliers').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('disruptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('alerts').select('*', { count: 'exact', head: true }).eq('status', 'unread'),
    ])

    return NextResponse.json({
      suppliers: suppliers.count || 0,
      orders: orders.count || 0,
      disruptions: disruptions.count || 0,
      alerts: alerts.count || 0,
    })

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}