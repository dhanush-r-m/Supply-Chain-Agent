import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    // Disruptions by type
    const { data: disruptions } = await supabaseAdmin
      .from('disruptions')
      .select('type, severity, detected_at')
      .order('detected_at', { ascending: true })
      .limit(30)

    // Orders by status
    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('status')

    // Suppliers by category
    const { data: suppliers } = await supabaseAdmin
      .from('suppliers')
      .select('category, reliability_score')
      .eq('is_active', true)

    // Rerouting actions
    const { data: reroutings } = await supabaseAdmin
      .from('rerouting_actions')
      .select('executed_at, cost_impact, orders_affected')
      .order('executed_at', { ascending: true })
      .limit(10)

    // Process disruptions by date
    const disruptionsByDate = disruptions?.reduce((acc: any, d) => {
      const date = new Date(d.detected_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      if (!acc[date]) acc[date] = { date, count: 0, avgSeverity: 0, total: 0 }
      acc[date].count++
      acc[date].total += d.severity
      acc[date].avgSeverity = Math.round(acc[date].total / acc[date].count)
      return acc
    }, {})

    // Orders pie data
    const ordersByStatus = orders?.reduce((acc: any, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1
      return acc
    }, {})

    // Suppliers by category
    const suppliersByCategory = suppliers?.reduce((acc: any, s) => {
      if (!acc[s.category]) acc[s.category] = { category: s.category, count: 0, avgReliability: 0, total: 0 }
      acc[s.category].count++
      acc[s.category].total += s.reliability_score
      acc[s.category].avgReliability = parseFloat((acc[s.category].total / acc[s.category].count).toFixed(1))
      return acc
    }, {})

    return NextResponse.json({
      disruptions_timeline: Object.values(disruptionsByDate || {}),
      orders_by_status: Object.entries(ordersByStatus || {}).map(([name, value]) => ({ name, value })),
      suppliers_by_category: Object.values(suppliersByCategory || {}),
      rerouting_timeline: reroutings?.map(r => ({
        date: new Date(r.executed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        cost: r.cost_impact,
        orders: r.orders_affected,
      })) || [],
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}