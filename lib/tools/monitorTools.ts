import { tool } from '@langchain/core/tools'
import { z } from 'zod'

// TOOL 1 — Scan news for supplier disruptions
export const scanNewsTool = tool(
  async ({ supplier_name, location, country }) => {
    // Multiple targeted searches
    const queries = [
      `${location} factory strike shutdown`,
      `${location} flood disaster emergency`,
      `${country} supply chain disruption shortage`,
      `${location} port delay congestion`,
    ]

    const allArticles: any[] = []

    for (const query of queries) {
      const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&pageSize=3&language=en&apiKey=${process.env.NEWS_API_KEY}`

      const response = await fetch(url)
      const data = await response.json()

      if (data.status === 'ok' && data.articles?.length) {
        allArticles.push(...data.articles)
      }
    }

    if (!allArticles.length) {
      return JSON.stringify({
        found: false,
        message: `No disruption news found for ${location}`,
      })
    }

    // Deduplicate by title
    const seen = new Set()
    const unique = allArticles.filter(a => {
      if (seen.has(a.title)) return false
      seen.add(a.title)
      return true
    })

    return JSON.stringify({
      found: true,
      supplier: supplier_name,
      location,
      articles: unique.slice(0, 5).map((a: any) => ({
        title: a.title,
        description: a.description,
        url: a.url,
        publishedAt: a.publishedAt,
        source: a.source.name,
      })),
    })
  },
  {
    name: 'scan_news',
    description: 'Scans latest news for disruptions related to a supplier location',
    schema: z.object({
      supplier_name: z.string(),
      location: z.string(),
      country: z.string(),
    }),
  }
)

// TOOL 2 — Check weather at supplier location
export const checkWeatherTool = tool(
  async ({ location, latitude, longitude }) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${process.env.OPENWEATHER_API_KEY}&units=metric`

    const response = await fetch(url)
    const data = await response.json()

    if (data.cod !== 200) {
      return JSON.stringify({
        found: false,
        message: `Weather data not found for ${location}`,
      })
    }

    const weather = {
      location,
      condition: data.weather[0].main,
      description: data.weather[0].description,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      wind_speed: data.wind.speed,
      is_dangerous: ['Thunderstorm', 'Tornado', 'Hurricane', 'Squall'].includes(data.weather[0].main),
    }

    return JSON.stringify(weather)
  },
  {
    name: 'check_weather',
    description: 'Checks current weather conditions at a supplier location',
    schema: z.object({
      location: z.string().describe('Location name'),
      latitude: z.number().describe('Latitude coordinate'),
      longitude: z.number().describe('Longitude coordinate'),
    }),
  }
)

// TOOL 3 — Save disruption to Supabase
export const saveDisruptionTool = tool(
  async ({ supplier_id, type, severity, description, source_url }) => {
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data, error } = await supabase
      .from('disruptions')
      .insert({
        supplier_id,
        type,
        severity,
        description,
        source_url,
        status: 'active',
      })
      .select()
      .single()

    if (error) {
      return JSON.stringify({ success: false, error: error.message })
    }

    // Also create an alert
    await supabase.from('alerts').insert({
      disruption_id: data.id,
      risk_score: severity,
      message: `${type.toUpperCase()} detected: ${description}`,
      status: 'unread',
    })

    return JSON.stringify({ success: true, disruption_id: data.id })
  },
  {
    name: 'save_disruption',
    description: 'Saves a detected disruption to the database',
    schema: z.object({
      supplier_id: z.string().describe('UUID of the affected supplier'),
      type: z.string().describe('Type: weather, news, logistics'),
      severity: z.number().describe('Severity score 1-10'),
      description: z.string().describe('Description of the disruption'),
      source_url: z.string().describe('URL of the news source'),
    }),
  }
)
// TOOL 4 — Global supply chain news scan
export const scanGlobalNewsTool = tool(
  async () => {
    const queries = [
      'supply chain disruption 2025',
      'factory shutdown strike India',
      'port congestion delay shipping',
      'semiconductor shortage electronics',
    ]

    const allArticles: any[] = []

    for (const query of queries) {
      const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&pageSize=3&language=en&apiKey=${process.env.NEWS_API_KEY}`

      const response = await fetch(url)
      const data = await response.json()

      if (data.status === 'ok' && data.articles?.length) {
        allArticles.push(...data.articles.map((a: any) => ({
          title: a.title,
          description: a.description,
          url: a.url,
          publishedAt: a.publishedAt,
          source: a.source.name,
        })))
      }
    }

    return JSON.stringify({
      found: allArticles.length > 0,
      articles: allArticles.slice(0, 10),
    })
  },
  {
    name: 'scan_global_news',
    description: 'Scans global supply chain disruption news',
    schema: z.object({}),
  }
)