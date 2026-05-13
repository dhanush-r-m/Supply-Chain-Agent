import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import { querySupplyChainTool } from '../tools/qaTools'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export async function runQAAgent(question: string) {
  const agent = createReactAgent({
    llm,
    tools: [querySupplyChainTool],
  })

  const result = await agent.invoke({
    messages: [{
      role: 'user',
      content: `You are a supply chain intelligence assistant.
Answer questions about the supply chain using available tools.
Always fetch real data before answering.
Be concise, specific and use numbers where possible.

Question: ${question}`,
    }],
  })

  const last = result.messages[result.messages.length - 1]
  return last.content as string
}