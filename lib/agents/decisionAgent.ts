import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { supabaseAdmin } from '../supabase'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export type DecisionResult = {
  disruption_id: string
  supplier_name: string
  risk_score: number
  action: 'monitor' | 'review' | 'reroute'
  reasoning: string
  executed: boolean
}

export async function runDecisionAgent(): Promise<DecisionResult[]> {
  console.log('🎯 Decision Agent starting...')

  // Get all active disruptions scored >= 1
  const { data: disruptions } = await supabaseAdmin
    .from('disruptions')
    .select(`
      *,
      suppliers (
        id, name, location, category,
        reliability_score, capacity, cost_per_unit
      )
    `)
    .eq('status', 'active')
    .order('severity', { ascending: false })

  if (!disruptions?.length) {
    console.log('No active disruptions to process')
    return []
  }

  const results: DecisionResult[] = []

  for (const disruption of disruptions) {
    const supplier = disruption.suppliers as any
    const score = disruption.severity

    console.log(`Processing: ${supplier?.name} - Score: ${score}`)

    let action: 'monitor' | 'review' | 'reroute'
    let reasoning = ''
    let executed = false

    if (score >= 8) {
      action = 'reroute'
      reasoning = `Critical risk score ${score}/10. Autonomous rerouting triggered.`

      const { data: alternatives, error: altError } = await supabaseAdmin
        .from('suppliers')
        .select('*')
        .eq('category', supplier?.category)
        .eq('is_active', true)
        .neq('id', supplier?.id)
        .order('reliability_score', { ascending: false })
        .limit(1)

      console.log('Category:', supplier?.category)
      console.log('Alternatives found:', alternatives?.length)
      console.log('Alt error:', altError)

      if (altError) {
        reasoning += ' Alternative supplier lookup failed - escalating to human review.'
        action = 'review'
      } else if (alternatives?.length) {
        const alt = alternatives[0]
        console.log('Best alternative:', alt.name)

        const { data: orders, error: ordersError } = await supabaseAdmin
          .from('orders')
          .select('id')
          .eq('supplier_id', supplier?.id)
          .eq('status', 'active')

        console.log('Orders found:', orders?.length)
        console.log('Orders error:', ordersError)

        const ordersCount = orders?.length || 0

        if (ordersError) {
          reasoning += ' Active order lookup failed - escalating to human review.'
          action = 'review'
        } else {
          let updateError: any = null

          if (ordersCount > 0) {
            const updateResult = await supabaseAdmin
              .from('orders')
              .update({
                status: 'rerouted',
                supplier_id: alt.id,
              })
              .eq('supplier_id', supplier?.id)
              .eq('status', 'active')

            updateError = updateResult.error
            console.log('Update error:', updateError)
            console.log('Updated orders:', ordersCount)
          }

          if (updateError) {
            reasoning += ' Order rerouting update failed - escalating to human review.'
            action = 'review'
          } else {
            await supabaseAdmin
              .from('rerouting_actions')
              .insert({
                disruption_id: disruption.id,
                original_supplier_id: supplier?.id,
                alternative_supplier_id: alt.id,
                orders_affected: ordersCount,
                cost_impact: Math.abs(alt.cost_per_unit - supplier?.cost_per_unit) * 100,
                delay_days: alt.country === supplier?.country ? 2 : 5,
                decision_reasoning: reasoning,
                executed_by: 'autonomous',
              })

            reasoning += ` Rerouted ${ordersCount} orders to ${alt.name}.`
            executed = true
            console.log(`✅ Auto-rerouted to ${alt.name}`)
          }
        }
      } else {
        reasoning += ' No alternatives found - escalating to human review.'
        action = 'review'
      }
    } else if (score >= 5) {
      action = 'review'
      reasoning = `Elevated risk score ${score}/10. Human review required before action.`

      await supabaseAdmin
        .from('alerts')
        .insert({
          disruption_id: disruption.id,
          risk_score: score,
          message: `[REVIEW REQUIRED] ${supplier?.name}: ${disruption.description?.slice(0, 100)}`,
          status: 'unread',
        })

      executed = true
      console.log(`⚠️ Review alert created for ${supplier?.name}`)
    } else {
      action = 'monitor'
      reasoning = `Low risk score ${score}/10. Monitoring only - no action needed.`
      executed = false
      console.log(`👁️ Monitoring ${supplier?.name}`)
    }

    results.push({
      disruption_id: disruption.id,
      supplier_name: supplier?.name || 'Unknown',
      risk_score: score,
      action,
      reasoning,
      executed,
    })
  }

  console.log(`✅ Decision Agent complete. Processed ${results.length} disruptions.`)
  return results
}
