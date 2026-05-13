import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import {
  executeReroutingTool,
  updateSupplierCapacityTool,
  createExecutionLogTool,
} from '../tools/executionTools'
import { supabaseAdmin } from '../supabase'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export async function runExecutionAgent() {
  console.log('⚡ Execution Agent starting...')

  // Get critical disruptions that need execution
  const { data: disruptions } = await supabaseAdmin
    .from('disruptions')
    .select(`
      *,
      suppliers (
        id, name, location, country,
        category, cost_per_unit, capacity
      )
    `)
    .eq('status', 'active')
    .gte('severity', 8)

  if (!disruptions?.length) {
    console.log('No critical disruptions need execution')
    return { executed: 0 }
  }

  console.log(`Executing rerouting for ${disruptions.length} critical disruptions...`)

  const agent = createReactAgent({
    llm,
    tools: [
      executeReroutingTool,
      updateSupplierCapacityTool,
      createExecutionLogTool,
    ],
  })

  let executed = 0

  for (const disruption of disruptions) {
    const supplier = disruption.suppliers as any
    if (!supplier) continue

    // Find best alternative
    const { data: alternatives } = await supabaseAdmin
      .from('suppliers')
      .select('*')
      .eq('category', supplier.category)
      .eq('is_active', true)
      .neq('id', supplier.id)
      .order('reliability_score', { ascending: false })
      .limit(3)

    if (!alternatives?.length) {
      console.log(`No alternatives for ${supplier.name}`)
      continue
    }

    console.log(`Executing rerouting for ${supplier.name}...`)

    try {
      await agent.invoke({
        messages: [{
          role: 'user',
          content: `Execute autonomous rerouting for this critical disruption:

Disruption ID: ${disruption.id}
Disrupted Supplier: ${supplier.name} (ID: ${supplier.id})
Category: ${supplier.category}
Severity: ${disruption.severity}/10

Available alternatives (ranked by reliability):
${alternatives.map((a, i) => `${i + 1}. ${a.name} — Reliability: ${a.reliability_score} — Cost: $${a.cost_per_unit}/unit — ID: ${a.id}`).join('\n')}

Instructions:
1. Use execute_rerouting with the BEST alternative (highest reliability)
2. Use update_supplier_capacity to update the alternative supplier
3. Use create_execution_log to log the action
4. Report what was executed`,
        }],
      })
      executed++
    } catch (err: any) {
      console.error(`Execution failed for ${supplier.name}:`, err.message)
    }
  }

  console.log(`✅ Execution Agent complete. Executed ${executed} reroutings.`)
  return { executed }
}