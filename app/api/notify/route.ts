import { NextRequest, NextResponse } from 'next/server'
import { runNotificationAgent } from '@/lib/agents/notificationAgent'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const type = body.type || 'alerts'

    console.log(`Notification Agent triggered — type: ${type}`)
    const result = await runNotificationAgent(type)

    return NextResponse.json({
      success: true,
      sent: result.sent,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Notification error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}