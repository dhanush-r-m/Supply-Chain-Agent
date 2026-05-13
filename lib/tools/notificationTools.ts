import { tool } from '@langchain/core/tools'
import { z } from 'zod'
import { Resend } from 'resend'
import { supabaseAdmin } from '../supabase'

const resend = new Resend(process.env.RESEND_API_KEY!)

// TOOL 1 — Send disruption alert email
export const sendAlertEmailTool = tool(
  async ({ to, subject, supplier_name, risk_score, disruption, action_taken }) => {
    try {
      await resend.emails.send({
        from: 'SupplyGuard AI <onboarding@resend.dev>',
        to: [to],
        subject,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #e4e1e9; padding: 32px; border-radius: 12px;">
            <div style="border-bottom: 2px solid #00e6a1; padding-bottom: 16px; margin-bottom: 24px;">
              <h1 style="color: #00e6a1; margin: 0; font-size: 24px;">🔗 SupplyGuard AI</h1>
              <p style="color: #888; margin: 4px 0 0; font-size: 13px;">Autonomous Supply Chain Intelligence</p>
            </div>

            <div style="background: ${risk_score >= 8 ? '#1a0a0a' : '#1a1a0a'}; border: 1px solid ${risk_score >= 8 ? '#ef4444' : '#f59e0b'}; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
              <p style="color: ${risk_score >= 8 ? '#ef4444' : '#f59e0b'}; font-weight: 700; font-size: 16px; margin: 0 0 8px;">
                ${risk_score >= 8 ? '🚨 CRITICAL ALERT' : '⚠️ WARNING ALERT'}
              </p>
              <p style="margin: 0; font-size: 14px;"><strong>Supplier:</strong> ${supplier_name}</p>
              <p style="margin: 8px 0 0; font-size: 14px;"><strong>Risk Score:</strong> ${risk_score}/10</p>
            </div>

            <div style="margin-bottom: 24px;">
              <h3 style="color: #00e6a1; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em;">Disruption Details</h3>
              <p style="font-size: 14px; line-height: 1.6; color: #ccc;">${disruption}</p>
            </div>

            <div style="background: #111118; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
              <h3 style="color: #00e6a1; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 8px;">Action Taken</h3>
              <p style="font-size: 14px; color: #ccc; margin: 0;">${action_taken}</p>
            </div>

            <p style="font-size: 12px; color: #555; text-align: center;">
              This is an automated alert from SupplyGuard AI.<br/>
              Powered by Gemini AI + LangGraph
            </p>
          </div>
        `,
      })

      return JSON.stringify({ success: true, sent_to: to })
    } catch (err: any) {
      return JSON.stringify({ success: false, error: err.message })
    }
  },
  {
    name: 'send_alert_email',
    description: 'Sends disruption alert email to operations team',
    schema: z.object({
      to: z.string().describe('Email address to send to'),
      subject: z.string().describe('Email subject'),
      supplier_name: z.string().describe('Name of disrupted supplier'),
      risk_score: z.number().describe('Risk score 1-10'),
      disruption: z.string().describe('Disruption description'),
      action_taken: z.string().describe('What action was taken'),
    }),
  }
)

// TOOL 2 — Send customer delay notification
export const sendCustomerNotificationTool = tool(
  async ({ supplier_id, delay_days, alternative_supplier }) => {
    try {
      // Get affected orders + customer emails
      const { data: orders } = await supabaseAdmin
        .from('orders')
        .select('customer_email, customer_name, product, expected_delivery')
        .eq('supplier_id', supplier_id)
        .in('status', ['active', 'rerouted'])

      if (!orders?.length) {
        return JSON.stringify({ success: true, notified: 0 })
      }

      // Send email to each unique customer
      const emails = [...new Set(orders.map(o => o.customer_email).filter(Boolean))]
      let notified = 0

      for (const email of emails) {
        const order = orders.find(o => o.customer_email === email)
        if (!email || email === 'unknown') continue

        await resend.emails.send({
          from: 'SupplyGuard AI <onboarding@resend.dev>',
          to: [email],
          subject: `Order Update: Delivery Rescheduled — ${order?.product}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px;">
              <h2 style="color: #1a1a2e;">Order Update</h2>
              <p>Dear ${order?.customer_name || 'Customer'},</p>
              <p>We wanted to inform you that your order for <strong>${order?.product}</strong> has been affected by a supply chain disruption.</p>
              <p><strong>Expected delay:</strong> +${delay_days} days</p>
              <p>We have automatically rerouted your order through <strong>${alternative_supplier}</strong> to minimize delays.</p>
              <p>Thank you for your patience.</p>
              <p style="color: #888; font-size: 12px;">— SupplyGuard AI Autonomous System</p>
            </div>
          `,
        })
        notified++
      }

      return JSON.stringify({ success: true, notified })
    } catch (err: any) {
      return JSON.stringify({ success: false, error: err.message })
    }
  },
  {
    name: 'send_customer_notification',
    description: 'Sends delay notifications to affected customers',
    schema: z.object({
      supplier_id: z.string().describe('UUID of disrupted supplier'),
      delay_days: z.number().describe('Expected delay in days'),
      alternative_supplier: z.string().describe('Name of alternative supplier'),
    }),
  }
)

// TOOL 3 — Send daily summary
export const sendDailySummaryTool = tool(
  async ({ to }) => {
    try {
      // Get today's stats
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const [disruptions, rerouting, alerts] = await Promise.all([
        supabaseAdmin
          .from('disruptions')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active'),
        supabaseAdmin
          .from('rerouting_actions')
          .select('*', { count: 'exact', head: true })
          .gte('executed_at', today.toISOString()),
        supabaseAdmin
          .from('alerts')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'unread'),
      ])

      await resend.emails.send({
        from: 'SupplyGuard AI <onboarding@resend.dev>',
        to: [to],
        subject: `Daily Supply Chain Report — ${new Date().toLocaleDateString()}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #e4e1e9; padding: 32px; border-radius: 12px;">
            <h1 style="color: #00e6a1;">📊 Daily Supply Chain Report</h1>
            <p style="color: #888;">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>

            <div style="display: grid; gap: 16px; margin: 24px 0;">
              <div style="background: #111118; padding: 16px; border-radius: 8px; border-left: 4px solid #f59e0b;">
                <p style="color: #888; font-size: 12px; margin: 0 0 4px; text-transform: uppercase;">Active Disruptions</p>
                <p style="font-size: 28px; font-weight: 800; color: #f59e0b; margin: 0;">${disruptions.count || 0}</p>
              </div>
              <div style="background: #111118; padding: 16px; border-radius: 8px; border-left: 4px solid #3b82f6;">
                <p style="color: #888; font-size: 12px; margin: 0 0 4px; text-transform: uppercase;">Reroutings Today</p>
                <p style="font-size: 28px; font-weight: 800; color: #3b82f6; margin: 0;">${rerouting.count || 0}</p>
              </div>
              <div style="background: #111118; padding: 16px; border-radius: 8px; border-left: 4px solid #ef4444;">
                <p style="color: #888; font-size: 12px; margin: 0 0 4px; text-transform: uppercase;">Unread Alerts</p>
                <p style="font-size: 28px; font-weight: 800; color: #ef4444; margin: 0;">${alerts.count || 0}</p>
              </div>
            </div>

            <p style="font-size: 12px; color: #555; text-align: center;">
              SupplyGuard AI • Powered by Gemini AI + LangGraph
            </p>
          </div>
        `,
      })

      return JSON.stringify({ success: true, sent_to: to })
    } catch (err: any) {
      return JSON.stringify({ success: false, error: err.message })
    }
  },
  {
    name: 'send_daily_summary',
    description: 'Sends daily supply chain summary email',
    schema: z.object({
      to: z.string().describe('Email to send summary to'),
    }),
  }
)