import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import {
  findAlternativeSuppliersTool,
  getSupplierDetailsTool,
  saveRecommendationTool,
} from '../tools/supplierTools'
import { supabaseAdmin } from '../supabase'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export async function runSupplierDiscoveryAgent() {
  console.log('🔎 Supplier Discovery Agent starting...')

  // Get all disruptions that need alternatives (severity >= 5)
  const { data: disruptions } = await supabaseAdmin
    .from('disruptions')
    .select(`
      *,
      suppliers (
        id, name, category,
        capacity, cost_per_unit,
        reliability_score
      )
    `)
    .eq('status', 'active')
    .gte('severity', 5)

  if (!disruptions?.length) {
    console.log('No high-risk disruptions need alternatives')
    return { processed: 0 }
  }

  console.log(`Finding alternatives for ${disruptions.length} disruptions...`)

  const agent = createReactAgent({
    llm,
    tools: [
      findAlternativeSuppliersTool,
      getSupplierDetailsTool,
      saveRecommendationTool,
    ],
  })

  let processed = 0

  for (const disruption of disruptions) {
    const supplier = disruption.suppliers as any
    if (!supplier) continue

    console.log(`Finding alternatives for: ${supplier.name}`)

    try {
      await agent.invoke({
        messages: [{
          role: 'user',
          content: `You are a supply chain procurement specialist.

Find the best alternative supplier for this disruption:

Disruption ID: ${disruption.id}
Disrupted Supplier ID: ${supplier.id}
Disrupted Supplier: ${supplier.name}
Category: ${supplier.category}
Current Cost/Unit: $${supplier.cost_per_unit}
Current Capacity: ${supplier.capacity}
Disruption: ${disruption.description}
Severity: ${disruption.severity}/10

Instructions:
1. Use get_supplier_details to get full info about disrupted supplier
2. Use find_alternative_suppliers to find alternatives
   - Use same category: ${supplier.category}
   - Required capacity: at least ${Math.floor(supplier.capacity * 0.5)}
3. Analyze each alternative:
   - Calculate cost_impact = (alternative cost - original cost) * 100
   - Estimate delay_days based on location difference
     (same country = 1-2 days, different country = 3-7 days)
   - Prefer high reliability score + low cost + same country
4. Use save_recommendation for the BEST alternative only
5. If no alternatives found, still report what you found

Be analytical. Pick the best option considering all factors.`,
        }],
      })
      processed++
    } catch (err: any) {
      console.error(`Error processing ${supplier.name}:`, err.message)
    }
  }

  console.log(`✅ Supplier Discovery complete. Processed ${processed} disruptions.`)
  return { processed }
}