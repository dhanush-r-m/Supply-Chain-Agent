import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { supabaseAdmin } from '../supabase'

// TOOL 1 — Execute order rerouting
export const executeReroutingTool = tool(
  async ({ original_supplier_id, alternative_supplier_id, disruption_id }) => {
    // Get original supplier info
    const { data: original } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .eq('id', original_supplier_id)
      .single()

    // Get alternative supplier info
    const { data: alternative } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .eq('id', alternative_supplier_id)
      .single()

    if (!original || !alternative) {
      return JSON.stringify({ success: false, error: 'Supplier not found' })
    }

    // Get all active orders for original supplier
    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('supplier_id', original_supplier_id)
      .eq('status', 'active')

    if (!orders?.length) {
      return JSON.stringify({
        success: true,
        message: 'No active orders to reroute',
        orders_rerouted: 0,
      })
    }

    // Calculate new delivery date
    const delayDays = alternative.country === original.country ? 2 : 5
    const newRoute = `${alternative.location} → ${original.location.split(',')[1]?.trim() || 'Destination'}`

    // Update all orders
    const { error } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'rerouted',
        supplier_id: alternative_supplier_id,
        route: newRoute,
        expected_delivery: new Date(
          Date.now() + (delayDays + 7) * 86400000
        ).toISOString(),
      })
      .eq('supplier_id', original_supplier_id)
      .eq('status', 'active')

    if (error) {
      return JSON.stringify({ success: false, error: error.message })
    }

    // Save rerouting action
    const costImpact = Math.abs(
      alternative.cost_per_unit - original.cost_per_unit
    ) * orders.length * 10

    await supabaseAdmin
      .from('rerouting_actions')
      .insert({
        disruption_id,
        original_supplier_id,
        alternative_supplier_id,
        orders_affected: orders.length,
        cost_impact: costImpact,
        delay_days: delayDays,
        decision_reasoning: `Autonomous execution: Rerouted ${orders.length} orders from ${original.name} to ${alternative.name}`,
        executed_by: 'autonomous',
      })

    return JSON.stringify({
      success: true,
      orders_rerouted: orders.length,
      original_supplier: original.name,
      alternative_supplier: alternative.name,
      new_route: newRoute,
      delay_days: delayDays,
      cost_impact: costImpact,
    })
  },
  {
    name: 'execute_rerouting',
    description: 'Executes order rerouting from disrupted supplier to alternative',
    schema: z.object({
      original_supplier_id: z.string().describe('UUID of disrupted supplier'),
      alternative_supplier_id: z.string().describe('UUID of alternative supplier'),
      disruption_id: z.string().describe('UUID of the disruption'),
    }),
  }
)

// TOOL 2 — Update supplier capacity
export const updateSupplierCapacityTool = tool(
  async ({ supplier_id, additional_orders }) => {
    const { data: supplier } = await supabaseAdmin
      .from('suppliers')
      .select('capacity')
      .eq('id', supplier_id)
      .single()

    if (!supplier) {
      return JSON.stringify({ success: false, error: 'Supplier not found' })
    }

    const newCapacity = Math.max(0, supplier.capacity - additional_orders * 10)

    await supabaseAdmin
      .from('suppliers')
      .update({ capacity: newCapacity })
      .eq('id', supplier_id)

    return JSON.stringify({
      success: true,
      supplier_id,
      old_capacity: supplier.capacity,
      new_capacity: newCapacity,
    })
  },
  {
    name: 'update_supplier_capacity',
    description: 'Updates supplier capacity after rerouting orders to them',
    schema: z.object({
      supplier_id: z.string().describe('UUID of supplier'),
      additional_orders: z.number().describe('Number of orders added'),
    }),
  }
)

// TOOL 3 — Create execution log
export const createExecutionLogTool = tool(
  async ({ disruption_id, action, details, success }) => {
    await supabaseAdmin
      .from('alerts')
      .insert({
        disruption_id,
        risk_score: 10,
        message: `[EXECUTION ${success ? 'SUCCESS' : 'FAILED'}] ${action}: ${details}`,
        status: 'unread',
      })

    return JSON.stringify({ success: true, logged: true })
  },
  {
    name: 'create_execution_log',
    description: 'Creates an execution log entry for auditing',
    schema: z.object({
      disruption_id: z.string().describe('UUID of disruption'),
      action: z.string().describe('Action taken'),
      details: z.string().describe('Details of execution'),
      success: z.boolean().describe('Whether execution succeeded'),
    }),
  }
)