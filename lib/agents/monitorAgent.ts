import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import { scanNewsTool, checkWeatherTool, saveDisruptionTool, scanGlobalNewsTool } from '../tools/monitorTools'
import { supabaseAdmin } from '../supabase'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export async function runMonitorAgent() {
  console.log('🔍 Monitor Agent starting...')

  // Fetch all active suppliers from Supabase
  const { data: suppliers, error } = await supabaseAdmin
    .from('suppliers')
    .select('*')
    .eq('is_active', true)

  if (error || !suppliers?.length) {
    console.error('Failed to fetch suppliers:', error)
    return { checked: 0, disruptions: 0 }
  }

  console.log(`Checking ${suppliers.length} suppliers...`)

  const agent = createReactAgent({
    llm,
    tools: [scanNewsTool, checkWeatherTool, saveDisruptionTool, scanGlobalNewsTool],
  })

  let totalDisruptions = 0

  // STEP 1 — Scan global supply chain news first
  console.log('🌍 Scanning global supply chain news...')
  try {
    await agent.invoke({
      messages: [{
        role: 'user',
        content: `Use scan_global_news tool to find any major 
global supply chain disruptions happening right now.

If you find anything with severity >= 3,
use save_disruption tool with the most relevant supplier
from this list:
${suppliers.map(s => `${s.id}: ${s.name} (${s.location})`).join('\n')}

Pick the most geographically or category relevant supplier.
Only save if it's a real disruption — not general business news.`,
      }],
    })
  } catch (err: any) {
    console.error('Global scan error:', err.message)
  }

  // STEP 2 — Check each supplier individually
  for (const supplier of suppliers) {
    console.log(`Checking: ${supplier.name} in ${supplier.location}`)

    try {
      const result = await agent.invoke({
        messages: [{
          role: 'user',
          content: `You are a supply chain monitor agent.

Check for disruptions for this supplier:
- Name: ${supplier.name}
- Location: ${supplier.location}
- Country: ${supplier.country}
- Supplier ID: ${supplier.id}
- Latitude: ${supplier.latitude}
- Longitude: ${supplier.longitude}

Instructions:
1. Use scan_news tool to check for disruption news
2. Use check_weather tool to check weather conditions
3. Analyze results carefully:

   Score severity 1-10:
   10 = Factory completely shutdown
   8  = Major strike or natural disaster
   6  = Significant delay or partial shutdown
   4  = Minor disruption or weather warning
   2  = Small delay, monitoring needed

4. Save disruption if severity >= 3
5. For weather: save if wind > 15m/s OR
   condition is Rain/Thunderstorm/Snow/Extreme
6. Always use save_disruption tool if
   you find ANYTHING relevant

Be thorough — better to catch early warnings.`,
        }],
      })

      const content = result.messages[result.messages.length - 1].content as string
      console.log(`${supplier.name}: ${content.slice(0, 150)}`)

      if (
        !content.toLowerCase().includes('no disruption') &&
        !content.toLowerCase().includes('no significant') &&
        !content.toLowerCase().includes('nothing found')
      ) {
        totalDisruptions++
      }
    } catch (err: any) {
      console.error(`Error checking ${supplier.name}:`, err.message)
    }
  }

  console.log(`✅ Monitor complete. Checked ${suppliers.length} suppliers. Found ${totalDisruptions} disruptions.`)
  return { checked: suppliers.length, disruptions: totalDisruptions }
}