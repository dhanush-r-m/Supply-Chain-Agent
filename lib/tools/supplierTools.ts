import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { supabaseAdmin } from '../supabase'

// TOOL 1 — Find alternative suppliers
export const findAlternativeSuppliersTool = tool(
  async ({ supplier_id, category, required_capacity }) => {
    // Get all active suppliers in same category
    const { data: alternatives } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .eq('category', category)
      .eq('is_active', true)
      .neq('id', supplier_id)
      .gte('capacity', required_capacity)
      .order('reliability_score', { ascending: false })

    if (!alternatives?.length) {
      return JSON.stringify({
        found: false,
        message: 'No alternative suppliers found in same category',
        alternatives: [],
      })
    }

    return JSON.stringify({
      found: true,
      count: alternatives.length,
      alternatives: alternatives.map(s => ({
        id: s.id,
        name: s.name,
        location: s.location,
        country: s.country,
        reliability_score: s.reliability_score,
        capacity: s.capacity,
        cost_per_unit: s.cost_per_unit,
        latitude: s.latitude,
        longitude: s.longitude,
      })),
    })
  },
  {
    name: 'find_alternative_suppliers',
    description: 'Finds alternative suppliers in the same category with sufficient capacity',
    schema: z.object({
      supplier_id: z.string().describe('ID of the disrupted supplier to exclude'),
      category: z.string().describe('Category of the supplier'),
      required_capacity: z.number().describe('Minimum capacity needed'),
    }),
  }
)

// TOOL 2 — Get disrupted supplier details
export const getSupplierDetailsTool = tool(
  async ({ supplier_id }) => {
    const { data: supplier } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .eq('id', supplier_id)
      .single()

    if (!supplier) {
      return JSON.stringify({ error: 'Supplier not found' })
    }

    // Count active orders
    const { count: activeOrders } = await supabaseAdmin
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('supplier_id', supplier_id)
      .eq('status', 'active')

    return JSON.stringify({
      ...supplier,
      active_orders: activeOrders || 0,
    })
  },
  {
    name: 'get_supplier_details',
    description: 'Gets full details of a supplier including active order count',
    schema: z.object({
      supplier_id: z.string().describe('UUID of the supplier'),
    }),
  }
)

// TOOL 3 — Save recommendation to DB
export const saveRecommendationTool = tool(
  async ({
    disruption_id,
    original_supplier_id,
    alternative_supplier_id,
    cost_impact,
    delay_days,
    reasoning,
  }) => {
    const { data, error } = await supabaseAdmin
      .from('rerouting_actions')
      .insert({
        disruption_id,
        original_supplier_id,
        alternative_supplier_id,
        orders_affected: 0,
        cost_impact,
        delay_days,
        decision_reasoning: reasoning,
        executed_by: 'recommendation',
      })
      .select()
      .single()

    if (error) {
      return JSON.stringify({ success: false, error: error.message })
    }

    return JSON.stringify({
      success: true,
      recommendation_id: data.id,
    })
  },
  {
    name: 'save_recommendation',
    description: 'Saves the best alternative supplier recommendation to database',
    schema: z.object({
      disruption_id: z.string().describe('UUID of the disruption'),
      original_supplier_id: z.string().describe('UUID of disrupted supplier'),
      alternative_supplier_id: z.string().describe('UUID of recommended alternative'),
      cost_impact: z.number().describe('Additional cost in USD'),
      delay_days: z.number().describe('Expected delay in days'),
      reasoning: z.string().describe('Why this alternative was chosen'),
    }),
  }
)