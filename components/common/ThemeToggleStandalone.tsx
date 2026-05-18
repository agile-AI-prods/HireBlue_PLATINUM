'use client'

import React, { useState, useEffect } from 'react'
import { SunOutlined, MoonOutlined } from '@ant-design/icons'

interface ThemeToggleStandaloneProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const ThemeToggleStandalone: React.FC<ThemeToggleStandaloneProps> = ({
  className = '',
  size = 'md'
}) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Get theme from localStorage or default to light
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark'
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    const initialTheme = savedTheme || systemTheme

    setTheme(initialTheme)
    document.documentElement.setAttribute('data-theme', initialTheme)
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
    localStorage.setItem('theme', newTheme)
  }

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div
        className={`theme-toggle-placeholder ${className}`}
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#e5e7eb',
          animation: 'pulse 2s infinite'
        }}
      />
    )
  }

  const sizeStyles = {
    sm: { width: '32px', height: '32px', fontSize: '14px' },
    md: { width: '40px', height: '40px', fontSize: '16px' },
    lg: { width: '48px', height: '48px', fontSize: '18px' }
  }

  return (
    <button
      onClick={toggleTheme}
      className={`theme-toggle-btn ${className}`}
      style={{
        ...sizeStyles[size],
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#374151',
        cursor: 'pointer',
        transition: 'all 0.3s ease-in-out',
        outline: 'none',
        padding: '0',
        margin: '0'
      }}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        // Moon icon for dark mode
        <MoonOutlined style={{ fontSize: '20px' }} />
      ) : (
        // Sun icon for light mode
        <SunOutlined style={{ fontSize: '20px' }} />
      )}
    </button>
  )
}

export default ThemeToggleStandalone
