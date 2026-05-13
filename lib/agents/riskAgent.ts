import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import {
  getDisruptionDetailsTool,
  updateRiskScoreTool,
  getActiveDisruptionsTool,
} from '../tools/riskTools'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export async function runRiskScoringAgent() {
  console.log('⚠️ Risk Scoring Agent starting...')

  const agent = createReactAgent({
    llm,
    tools: [
      getActiveDisruptionsTool,
      getDisruptionDetailsTool,
      updateRiskScoreTool,
    ],
  })

  const result = await agent.invoke({
    messages: [{
      role: 'user',
      content: `You are an expert supply chain risk analyst.

Your job:
1. Use get_active_disruptions to fetch all disruptions
2. For each disruption use get_disruption_details
3. Score each disruption 1-10 using this framework:

SEVERITY FACTORS (add points):
+3 if type is weather AND condition is extreme
+3 if orders_affected > 50
+2 if orders_affected > 20
+2 if alternative_suppliers = 0
+1 if alternative_suppliers < 2
+2 if supplier reliability < 7.0
+1 if supplier reliability < 8.5
+3 if description mentions: shutdown/closure/strike
+2 if description mentions: flood/cyclone/fire
+1 if description mentions: delay/congestion

DECISION RULES:
Score 1-4  → action = "monitor"
Score 5-7  → action = "review"
Score 8-10 → action = "reroute"

4. Use update_risk_score for each disruption
5. Return a summary of all scores

Be thorough and analytical. Consider all factors.`,
    }],
  })

  const lastMessage = result.messages[result.messages.length - 1]
  const summary = lastMessage.content as string

  console.log('✅ Risk Scoring complete')
  console.log(summary)

  return { summary }
}