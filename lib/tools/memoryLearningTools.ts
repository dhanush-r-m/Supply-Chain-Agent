import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { Pinecone } from '@pinecone-database/pinecone'
import { supabaseAdmin } from '../supabase'

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
})

// Embed text using Gemini
async function embedText(text: string): Promise<number[]> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/embedding-001:embedContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/embedding-001',
        content: { parts: [{ text }] },
      }),
    }
  )
  const data = await response.json()
  if (!data.embedding?.values) throw new Error('Embedding failed')
  return data.embedding.values
}

// TOOL 1 — Store disruption in memory
export const storeDisruptionMemoryTool = tool(
  async ({ disruption_id, supplier_name, category, type, severity, description, outcome }) => {
    try {
      const index = pinecone.index(process.env.PINECONE_MEMORY_INDEX!)
      const text = `Supplier: ${supplier_name} Category: ${category} Type: ${type} Severity: ${severity} Description: ${description} Outcome: ${outcome}`
      const vector = await embedText(text)

      await index.upsert([{
        id: `disruption-${disruption_id}`,
        values: vector,
        metadata: {
          disruption_id,
          supplier_name,
          category,
          type,
          severity,
          description: description.slice(0, 500),
          outcome,
          date: new Date().toISOString(),
        },
      }])

      return JSON.stringify({ success: true, stored: disruption_id })
    } catch (err: any) {
      return JSON.stringify({ success: false, error: err.message })
    }
  },
  {
    name: 'store_disruption_memory',
    description: 'Stores a disruption event in long-term vector memory',
    schema: z.object({
      disruption_id: z.string(),
      supplier_name: z.string(),
      category: z.string(),
      type: z.string(),
      severity: z.number(),
      description: z.string(),
      outcome: z.string(),
    }),
  }
)

// TOOL 2 — Search past disruptions
export const searchDisruptionMemoryTool = tool(
  async ({ query }) => {
    try {
      const index = pinecone.index(process.env.PINECONE_MEMORY_INDEX!)
      const vector = await embedText(query)

      const results = await index.query({
        vector,
        topK: 5,
        includeMetadata: true,
      })

      if (!results.matches.length) {
        return JSON.stringify({ found: false, message: 'No past disruptions found' })
      }

      return JSON.stringify({
        found: true,
        count: results.matches.length,
        disruptions: results.matches.map(m => ({
          score: m.score,
          ...m.metadata,
        })),
      })
    } catch (err: any) {
      return JSON.stringify({ success: false, error: err.message })
    }
  },
  {
    name: 'search_disruption_memory',
    description: 'Searches past disruptions by semantic similarity',
    schema: z.object({
      query: z.string().describe('Search query about past disruptions'),
    }),
  }
)

// TOOL 3 — Get supplier risk history
export const getSupplierRiskHistoryTool = tool(
  async ({ supplier_name }) => {
    try {
      // Get from Supabase
      const { data: disruptions } = await supabaseAdmin
        .from('disruptions')
        .select(`
          *,
          suppliers!inner (name)
        `)
        .eq('suppliers.name', supplier_name)
        .order('detected_at', { ascending: false })
        .limit(10)

      const { data: reroutings } = await supabaseAdmin
        .from('rerouting_actions')
        .select(`
          *,
          suppliers!rerouting_actions_original_supplier_id_fkey (name)
        `)
        .eq('suppliers.name', supplier_name)
        .limit(5)

      return JSON.stringify({
        supplier: supplier_name,
        total_disruptions: disruptions?.length || 0,
        total_reroutings: reroutings?.length || 0,
        disruption_history: disruptions || [],
        rerouting_history: reroutings || [],
      })
    } catch (err: any) {
      return JSON.stringify({ success: false, error: err.message })
    }
  },
  {
    name: 'get_supplier_risk_history',
    description: 'Gets full disruption and rerouting history for a supplier',
    schema: z.object({
      supplier_name: z.string().describe('Name of the supplier'),
    }),
  }
)

// TOOL 4 — Detect patterns
export const detectPatternsTool = tool(
  async () => {
    try {
      const { data: disruptions } = await supabaseAdmin
        .from('disruptions')
        .select(`
          type, severity,
          suppliers (name, category, country)
        `)
        .order('detected_at', { ascending: false })
        .limit(50)

      if (!disruptions?.length) {
        return JSON.stringify({ patterns: [], message: 'No data yet' })
      }

      // Count by category
      const categoryCount: Record<string, number> = {}
      const typeCount: Record<string, number> = {}
      const supplierCount: Record<string, number> = {}

      disruptions.forEach((d: any) => {
        const cat = d.suppliers?.category || 'Unknown'
        const type = d.type || 'Unknown'
        const name = d.suppliers?.name || 'Unknown'

        categoryCount[cat] = (categoryCount[cat] || 0) + 1
        typeCount[type] = (typeCount[type] || 0) + 1
        supplierCount[name] = (supplierCount[name] || 0) + 1
      })

      const riskiestCategory = Object.entries(categoryCount)
        .sort((a, b) => b[1] - a[1])[0]

      const mostCommonType = Object.entries(typeCount)
        .sort((a, b) => b[1] - a[1])[0]

      const riskiestSupplier = Object.entries(supplierCount)
        .sort((a, b) => b[1] - a[1])[0]

      return JSON.stringify({
        patterns: [
          {
            insight: `${riskiestCategory?.[0]} category has most disruptions`,
            count: riskiestCategory?.[1],
            recommendation: `Add more backup suppliers in ${riskiestCategory?.[0]} category`,
          },
          {
            insight: `${mostCommonType?.[0]} is most common disruption type`,
            count: mostCommonType?.[1],
            recommendation: `Set up early warning for ${mostCommonType?.[0]} events`,
          },
          {
            insight: `${riskiestSupplier?.[0]} has most disruptions`,
            count: riskiestSupplier?.[1],
            recommendation: `Consider reducing dependency on ${riskiestSupplier?.[0]}`,
          },
        ],
        category_breakdown: categoryCount,
        type_breakdown: typeCount,
      })
    } catch (err: any) {
      return JSON.stringify({ success: false, error: err.message })
    }
  },
  {
    name: 'detect_patterns',
    description: 'Analyzes historical disruptions to detect patterns and generate recommendations',
    schema: z.object({}),
  }
)