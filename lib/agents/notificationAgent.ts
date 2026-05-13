import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { createReactAgent } from '@langchain/langgraph/prebuilt'
import {
  sendAlertEmailTool,
  sendCustomerNotificationTool,
  sendDailySummaryTool,
} from '../tools/notificationTools'
import { supabaseAdmin } from '../supabase'

const llm = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY!,
  temperature: 0,
})

export async function runNotificationAgent(type: 'alerts' | 'summary' = 'alerts') {
  console.log('📧 Notification Agent starting...')

  const agent = createReactAgent({
    llm,
    tools: [
      sendAlertEmailTool,
      sendCustomerNotificationTool,
      sendDailySummaryTool,
    ],
  })

  if (type === 'summary') {
    await agent.invoke({
      messages: [{
        role: 'user',
        content: `Send a daily summary email to ${process.env.NOTIFICATION_EMAIL}.
        Use the send_daily_summary tool.`,
      }],
    })
    return { sent: 1 }
  }

  // Get unread critical alerts
  const { data: alerts } = await supabaseAdmin
    .from('alerts')
    .select(`
      *,
      disruptions (
        description, severity, supplier_id,
        suppliers (name, id)
      )
    `)
    .eq('status', 'unread')
    .gte('risk_score', 5)
    .order('risk_score', { ascending: false })
    .limit(5)

  if (!alerts?.length) {
    console.log('No alerts to notify')
    return { sent: 0 }
  }

  let sent = 0

  for (const alert of alerts) {
    const disruption = alert.disruptions as any
    const supplier = disruption?.suppliers as any

    try {
      await agent.invoke({
        messages: [{
          role: 'user',
          content: `Send notification for this supply chain alert:

Alert: ${alert.message}
Risk Score: ${alert.risk_score}/10
Supplier: ${supplier?.name || 'Unknown'}
Disruption: ${disruption?.description?.slice(0, 200) || 'Unknown'}

Instructions:
1. Send alert email to ${process.env.NOTIFICATION_EMAIL}
   Subject: "[SupplyGuard AI] ${alert.risk_score >= 8 ? 'CRITICAL' : 'WARNING'}: ${supplier?.name} Supply Disruption"
   Action taken: ${alert.risk_score >= 8 ? 'Autonomous rerouting initiated' : 'Human review required'}

2. If risk_score >= 8, also use send_customer_notification
   supplier_id: ${supplier?.id}
   delay_days: 3
   alternative_supplier: Best available alternative

Report what was sent.`,
        }],
      })
      sent++
    } catch (err: any) {
      console.error('Notification failed:', err.message)
    }
  }

  console.log(`✅ Notification Agent complete. Sent ${sent} notifications.`)
  return { sent }
}