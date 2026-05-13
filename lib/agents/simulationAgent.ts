import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { supabaseAdmin } from '../supabase'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

// TOOL 1 — Get supplier impact
const getSupplierImpactTool = tool(
  async ({ supplier_name }) => {
    const { data: supplier } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .ilike('name', `%${supplier_name}%`)
      .single()

    if (!supplier) {
      return JSON.stringify({ error: `Supplier "${supplier_name}" not found` })
    }

    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('supplier_id', supplier.id)
      .eq('status', 'active')

    const { data: alternatives } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .eq('category', supplier.category)
      .eq('is_active', true)
      .neq('id', supplier.id)
      .order('reliability_score', { ascending: false })

    return JSON.stringify({
      supplier,
      orders_at_risk: orders?.length || 0,
      order_details: orders || [],
      alternatives: alternatives || [],
      alternatives_count: alternatives?.length || 0,
    })
  },
  {
    name: 'get_supplier_impact',
    description: 'Gets impact analysis for a supplier going down',
    schema: z.object({
      supplier_name: z.string().describe('Name of the supplier to simulate'),
    }),
  }
)

// TOOL 2 — Calculate cost impact
const calculateCostImpactTool = tool(
  async ({ original_cost_per_unit, alternative_cost_per_unit, orders_count, delay_days }) => {
    const costDiff = alternative_cost_per_unit - original_cost_per_unit
    const totalCostImpact = costDiff * orders_count * 10
    const delayImpact = delay_days * orders_count * 50 // $50 per order per day

    return JSON.stringify({
      cost_per_unit_diff: costDiff.toFixed(2),
      total_cost_impact: totalCostImpact.toFixed(2),
      delay_impact: delayImpact.toFixed(2),
      total_impact: (totalCostImpact + delayImpact).toFixed(2),
      is_positive: totalCostImpact > 0,
    })
  },
  {
    name: 'calculate_cost_impact',
    description: 'Calculates financial impact of supplier disruption',
    schema: z.object({
      original_cost_per_unit: z.number(),
      alternative_cost_per_unit: z.number(),
      orders_count: z.number(),
      delay_days: z.number(),
    }),
  }
)

// TOOL 3 — Get category vulnerability
const getCategoryVulnerabilityTool = tool(
  async ({ category }) => {
    const { data: suppliers } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .eq('category', category)
      .eq('is_active', true)

    const { data: disruptions } = await supabaseAdmin
      .from('disruptions')
      .select(`
        severity,
        suppliers!inner (category)
      `)
      .eq('suppliers.category', category)
      .eq('status', 'active')

    const avgReliability = suppliers?.length
      ? suppliers.reduce((s, x) => s + x.reliability_score, 0) / suppliers.length
      : 0

    return JSON.stringify({
      category,
      total_suppliers: suppliers?.length || 0,
      active_disruptions: disruptions?.length || 0,
      avg_reliability: avgReliability.toFixed(1),
      vulnerability_score: Math.round(10 - avgReliability + (disruptions?.length || 0)),
    })
  },
  {
    name: 'get_category_vulnerability',
    description: 'Gets vulnerability score for a supplier category',
    schema: z.object({
      category: z.string().describe('Category to analyze'),
    }),
  }
)

export interface SimulationResult {
  scenario: string
  supplier_name: string
  orders_at_risk: number
  best_alternative: string
  cost_impact: string
  delay_days: number
  risk_level: string
  recommendations: string[]
  full_analysis: string
}

export async function runSimulation(scenario: string): Promise<SimulationResult> {
  console.log(`🧪 Running simulation: ${scenario}`)

  const agent = createReactAgent({
    llm,
    tools: [
      getSupplierImpactTool,
      calculateCostImpactTool,
      getCategoryVulnerabilityTool,
    ],
  })

  const result = await agent.invoke({
    messages: [{
      role: 'user',
      content: `You are a supply chain simulation expert.
Run this what-if scenario: "${scenario}"

Instructions:
1. Use get_supplier_impact to analyze affected supplier
2. Use calculate_cost_impact with best alternative
3. Use get_category_vulnerability for the category
4. Return a structured JSON response with:
   {
     "supplier_name": "name",
     "orders_at_risk": number,
     "best_alternative": "name",
     "cost_impact": "$X,XXX",
     "delay_days": number,
     "risk_level": "LOW|MEDIUM|HIGH|CRITICAL",
     "recommendations": ["rec1", "rec2", "rec3"],
     "summary": "2-3 sentence summary"
   }

Be specific with numbers. Use real data from tools.`,
    }],
  })

  const last = result.messages[result.messages.length - 1]
  const content = last.content as string

  // Parse JSON from response
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return {
        scenario,
        supplier_name: parsed.supplier_name || 'Unknown',
        orders_at_risk: parsed.orders_at_risk || 0,
        best_alternative: parsed.best_alternative || 'None found',
        cost_impact: parsed.cost_impact || '$0',
        delay_days: parsed.delay_days || 0,
        risk_level: parsed.risk_level || 'MEDIUM',
        recommendations: parsed.recommendations || [],
        full_analysis: parsed.summary || content,
      }
    }
  } catch {
    console.log('Could not parse JSON, using raw response')
  }

  return {
    scenario,
    supplier_name: scenario,
    orders_at_risk: 0,
    best_alternative: 'Analysis complete',
    cost_impact: 'See analysis',
    delay_days: 0,
    risk_level: 'MEDIUM',
    recommendations: [],
    full_analysis: content,
  }
}