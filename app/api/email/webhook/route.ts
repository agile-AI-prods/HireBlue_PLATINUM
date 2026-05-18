import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const events = await request.json()

    // Process each event
    for (const event of events) {
      const { event: eventType, email, message_id, timestamp, reason } = event

      console.log(`SendGrid webhook event: ${eventType} for ${email}`)

      // You can store these events in your database for tracking
      // For now, we'll just log them
      switch (eventType) {
        case 'delivered':
          console.log(`Email delivered: ${email} (${message_id})`)
          break
        case 'bounce':
          console.log(`Email bounced: ${email} - ${reason}`)
          break
        case 'dropped':
          console.log(`Email dropped: ${email} - ${reason}`)
          break
        case 'spam_report':
          console.log(`Spam report: ${email}`)
          break
        case 'unsubscribe':
          console.log(`Unsubscribe: ${email}`)
          // You might want to update user preferences here
          break
        case 'group_unsubscribe':
          console.log(`Group unsubscribe: ${email}`)
          break
        case 'group_resubscribe':
          console.log(`Group resubscribe: ${email}`)
          break
        default:
          console.log(`Unknown event type: ${eventType}`)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('SendGrid webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
