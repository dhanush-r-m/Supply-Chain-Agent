import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const [suppliers, disruptions, orders, alerts] = await Promise.all([
      supabaseAdmin.from('suppliers').select('reliability_score').eq('is_active', true),
      supabaseAdmin.from('disruptions').select('severity').eq('status', 'active'),
      supabaseAdmin.from('orders').select('status'),
      supabaseAdmin.from('alerts').select('*', { count: 'exact', head: true }).eq('status', 'unread'),
    ])

    const avgReliability = suppliers.data?.length
      ? suppliers.data.reduce((s, x) => s + x.reliability_score, 0) / suppliers.data.length
      : 10

    const avgRisk = disruptions.data?.length
      ? disruptions.data.reduce((s, x) => s + x.severity, 0) / disruptions.data.length
      : 0

    const totalOrders = orders.data?.length || 0
    const reroutedOrders = orders.data?.filter(o => o.status === 'rerouted').length || 0
    const reroutedPct = totalOrders > 0 ? (reroutedOrders / totalOrders) * 100 : 0

    // Health score formula
    let score = 100
    score -= avgRisk * 3          // each risk point costs 3
    score -= reroutedPct * 0.5    // each rerouted % costs 0.5
    score += (avgReliability - 5) * 2  // reliability above 5 adds points
    score = Math.max(0, Math.min(100, Math.round(score)))

    const status = score >= 80 ? 'HEALTHY' : score >= 60 ? 'MODERATE' : 'CRITICAL'
    const color = score >= 80 ? '#00e6a1' : score >= 60 ? '#f59e0b' : '#ef4444'

    return NextResponse.json({
      score,
      status,
      color,
      metrics: {
        avg_reliability: avgReliability.toFixed(1),
        avg_risk: avgRisk.toFixed(1),
        active_disruptions: disruptions.data?.length || 0,
        rerouted_orders: reroutedOrders,
        unread_alerts: alerts.count || 0,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}