import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { supabaseAdmin } from '../supabase'

export const querySupplyChainTool = tool(
  async ({ query_type }) => {
    if (query_type === 'disruptions') {
      const { data } = await supabaseAdmin
        .from('disruptions')
        .select('*, suppliers(name, location, category)')
        .eq('status', 'active')
        .order('severity', { ascending: false })
      return JSON.stringify(data || [])
    }

    if (query_type === 'suppliers') {
      const { data } = await supabaseAdmin
        .from('suppliers')
        .select('*')
        .eq('is_active', true)
        .order('reliability_score', { ascending: false })
      return JSON.stringify(data || [])
    }

    if (query_type === 'orders') {
      const { data } = await supabaseAdmin
        .from('orders')
        .select('*, suppliers(name, location)')
        .order('created_at', { ascending: false })
      return JSON.stringify(data || [])
    }

    if (query_type === 'rerouting') {
      const { data } = await supabaseAdmin
        .from('rerouting_actions')
        .select('*')
        .order('executed_at', { ascending: false })
        .limit(10)
      return JSON.stringify(data || [])
    }

    if (query_type === 'alerts') {
      const { data } = await supabaseAdmin
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      return JSON.stringify(data || [])
    }

    return JSON.stringify({ error: 'Unknown query type' })
  },
  {
    name: 'query_supply_chain',
    description: 'Queries supply chain data. Use query_type: disruptions, suppliers, orders, rerouting, or alerts',
    schema: z.object({
      query_type: z.enum(['disruptions', 'suppliers', 'orders', 'rerouting', 'alerts']),
    }),
  }
)