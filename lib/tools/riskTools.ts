import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { supabaseAdmin } from '../supabase'

// TOOL 1 — Get disruption details with context
export const getDisruptionDetailsTool = tool(
  async ({ disruption_id }) => {
    // Get disruption + supplier info
    const { data: disruption } = await supabaseAdmin
      .from('disruptions')
      .select(`
        *,
        suppliers (
          name,
          location,
          country,
          category,
          reliability_score,
          capacity,
          cost_per_unit
        )
      `)
      .eq('id', disruption_id)
      .single()

    if (!disruption) {
      return JSON.stringify({ error: 'Disruption not found' })
    }

    // Count affected orders
    const { count: ordersAffected } = await supabaseAdmin
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('supplier_id', disruption.supplier_id)
      .eq('status', 'active')

    // Count alternative suppliers in same category
    const { count: alternatives } = await supabaseAdmin
      .from('suppliers')
      .select('*', { count: 'exact', head: true })
      .eq('category', disruption.suppliers?.category || '')
      .eq('is_active', true)
      .neq('id', disruption.supplier_id)

    return JSON.stringify({
      disruption_id,
      type: disruption.type,
      severity: disruption.severity,
      description: disruption.description,
      supplier: disruption.suppliers,
      orders_affected: ordersAffected || 0,
      alternative_suppliers: (alternatives || 1) - 1,
      detected_at: disruption.detected_at,
    })
  },
  {
    name: 'get_disruption_details',
    description: 'Gets full details of a disruption including supplier info, affected orders and alternatives',
    schema: z.object({
      disruption_id: z.string().describe('UUID of the disruption'),
    }),
  }
)

// TOOL 2 — Update risk score in DB
export const updateRiskScoreTool = tool(
  async ({ disruption_id, risk_score, action, reasoning }) => {
    // Update disruption severity
    const { error: disruptionError } = await supabaseAdmin
      .from('disruptions')
      .update({
        severity: risk_score,
        description: reasoning,
      })
      .eq('id', disruption_id)

    if (disruptionError) {
      return JSON.stringify({ success: false, error: disruptionError.message })
    }

    // Create or update alert
    const { error: alertError } = await supabaseAdmin
      .from('alerts')
      .upsert({
        disruption_id,
        risk_score,
        message: `[${action.toUpperCase()}] Risk Score ${risk_score}/10 — ${reasoning}`,
        status: 'unread',
      })

    if (alertError) {
      return JSON.stringify({ success: false, error: alertError.message })
    }

    return JSON.stringify({
      success: true,
      disruption_id,
      risk_score,
      action,
      reasoning,
    })
  },
  {
    name: 'update_risk_score',
    description: 'Updates the risk score and action decision for a disruption',
    schema: z.object({
      disruption_id: z.string().describe('UUID of the disruption'),
      risk_score: z.number().describe('Final risk score 1-10'),
      action: z.enum(['monitor', 'review', 'reroute']).describe('Action to take'),
      reasoning: z.string().describe('Clear explanation of the risk score and action'),
    }),
  }
)

// TOOL 3 — Get all active disruptions
export const getActiveDisruptionsTool = tool(
  async () => {
    const { data: disruptions } = await supabaseAdmin
      .from('disruptions')
      .select(`
        id,
        type,
        severity,
        description,
        supplier_id,
        suppliers (name, location, category)
      `)
      .eq('status', 'active')
      .order('severity', { ascending: false })

    return JSON.stringify({
      disruptions: disruptions || [],
      count: disruptions?.length || 0,
    })
  },
  {
    name: 'get_active_disruptions',
    description: 'Gets all active disruptions that need risk scoring',
    schema: z.object({}),
  }
)