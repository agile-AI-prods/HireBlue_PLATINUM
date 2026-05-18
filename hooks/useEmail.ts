import { useState } from 'react'

interface EmailOptions {
  to: string
  subject: string
  text?: string
  html?: string
  templateId?: string
  dynamicTemplateData?: Record<string, any>
}

interface EmailResult {
  success: boolean
  message?: string
  error?: string
}

export const useEmail = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendEmail = async (options: EmailOptions): Promise<EmailResult> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(options),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send email')
      }

      return { success: true, message: data.message }
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send email'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const sendWelcomeEmail = async (userEmail: string, userName: string, role: string): Promise<EmailResult> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/email/welcome', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ userEmail, userName, role }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send welcome email')
      }

      return { success: true, message: data.message }
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send welcome email'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const sendPasswordResetEmail = async (email: string): Promise<EmailResult> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/email/password-reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send password reset email')
      }

      return { success: true, message: data.message }
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send password reset email'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  return {
    sendEmail,
    sendWelcomeEmail,
    sendPasswordResetEmail,
    loading,
    error,
  }
}
