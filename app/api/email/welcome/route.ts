import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { SendGridService } from '@/lib/sendgrid'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { userEmail, userName, role } = await request.json()

    if (!userEmail || !userName || !role) {
      return NextResponse.json({ 
        error: 'Missing required fields: userEmail, userName, role' 
      }, { status: 400 })
    }

    const result = await SendGridService.sendWelcomeEmail(userEmail, userName, role)

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Welcome email sent successfully' 
      })
    } else {
      return NextResponse.json({ 
        error: 'Failed to send welcome email', 
        details: result.error 
      }, { status: 500 })
    }
  } catch (error) {
    console.error('Welcome email API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
