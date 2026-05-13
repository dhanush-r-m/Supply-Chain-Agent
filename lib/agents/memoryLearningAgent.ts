import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import {
  storeDisruptionMemoryTool,
  searchDisruptionMemoryTool,
  getSupplierRiskHistoryTool,
  detectPatternsTool,
} from '../tools/memoryLearningTools'
import { supabaseAdmin } from '../supabase'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export async function runMemoryLearningAgent() {
  console.log('🧠 Memory Learning Agent starting...')

  const agent = createReactAgent({
    llm,
    tools: [
      storeDisruptionMemoryTool,
      searchDisruptionMemoryTool,
      getSupplierRiskHistoryTool,
      detectPatternsTool,
    ],
  })

  // Get all active disruptions to store
  const { data: disruptions } = await supabaseAdmin
    .from('disruptions')
    .select(`
      *,
      suppliers (name, category)
    `)
    .eq('status', 'active')
    .order('detected_at', { ascending: false })
    .limit(20)

  if (!disruptions?.length) {
    console.log('No disruptions to memorize')
    return { stored: 0, patterns: null }
  }

  const result = await agent.invoke({
    messages: [{
      role: 'user',
      content: `You are a supply chain learning system.

Active disruptions to memorize:
${disruptions.map((d: any) => `
- ID: ${d.id}
  Supplier: ${d.suppliers?.name}
  Category: ${d.suppliers?.category}
  Type: ${d.type}
  Severity: ${d.severity}
  Description: ${d.description?.slice(0, 150)}
`).join('\n')}

Instructions:
1. Use store_disruption_memory for each disruption
   Set outcome based on severity:
   - severity >= 8: "Autonomous rerouting executed"
   - severity >= 5: "Human review triggered"
   - severity < 5: "Monitoring only"

2. Use detect_patterns to find insights
   across all historical data

3. Return a summary of:
   - How many disruptions stored
   - Key patterns found
   - Top recommendations`,
    }],
  })

  const lastMessage = result.messages[result.messages.length - 1]
  const summary = lastMessage.content as string

  console.log('🧠 Memory Learning complete')
  console.log(summary)

  return { stored: disruptions.length, patterns: summary }
}

// Search memory for Q&A
export async function searchSupplyChainMemory(query: string) {
  const agent = createReactAgent({
    llm,
    tools: [
      searchDisruptionMemoryTool,
      getSupplierRiskHistoryTool,
      detectPatternsTool,
    ],
  })

  const result = await agent.invoke({
    messages: [{
      role: 'user',
      content: `Answer this question using supply chain memory:
"${query}"

Use available tools to search memory and history.
Give a specific, data-driven answer.`,
    }],
  })

  const last = result.messages[result.messages.length - 1]
  return last.content as string
}