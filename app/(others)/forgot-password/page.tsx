"use client"
import { useState } from 'react'
import { useEmail } from '@/hooks/useEmail'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const { sendPasswordResetEmail, loading, error } = useEmail()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const result = await sendPasswordResetEmail(email)
    if (result.success) {
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <div className="ls-widget">
        <div className="tabs-box p-4">
          <div className="widget-title">
            <h4>Check Your Email</h4>
          </div>
          <div className="text-center">
            <p>We've sent a password reset link to <strong>{email}</strong></p>
            <p>Please check your email and click the link to reset your password.</p>
            <p>The link will expire in 1 hour.</p>
            <button 
              className="theme-btn btn-style-one mt-3"
              onClick={() => {
                setSubmitted(false)
                setEmail('')
              }}
            >
              Send Another Email
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="ls-widget">
      <div className="tabs-box p-4">
        <div className="widget-title">
          <h4>Reset Your Password</h4>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          {error && (
            <div className="ui-danger mb-3">
              {error}
            </div>
          )}
          
          <div className="form-group">
            <button 
              type="submit" 
              className="theme-btn btn-style-one w-100"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </div>
        </form>
        
        <div className="text-center mt-3">
          <p>
            Remember your password?{' '}
            <a href="/login" className="text-primary">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  )
}
