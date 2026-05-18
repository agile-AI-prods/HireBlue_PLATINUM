'use client'

import React, { useState, useEffect } from 'react'
import { SunOutlined, MoonOutlined } from '@ant-design/icons'

interface ThemeToggleSimpleProps {
  className?: string
}

const ThemeToggleSimple: React.FC<ThemeToggleSimpleProps> = ({ className = '' }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark'
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    const initialTheme = savedTheme || systemTheme

    setTheme(initialTheme)
    // Set both data-theme attribute and class for compatibility
    document.documentElement.setAttribute('data-theme', initialTheme)
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    // Set both data-theme attribute and class for compatibility
    document.documentElement.setAttribute('data-theme', newTheme)
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('theme', newTheme)
  }

  if (!mounted) {
    return (
      <div
        className={`theme-toggle-loading ${className}`}
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          backgroundColor: '#ccc',
          display: 'inline-block'
        }}
      />
    )
  }

  return (
    <button
      onClick={toggleTheme}
      className={`theme-toggle-simple ${className}`}
      style={{
        width: '40px',
        height: '40px',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        fontWeight: 'bold',
        transition: 'all 0.3s ease',
        outline: 'none',
      }}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <MoonOutlined style={{ fontSize: '18px', color: "black" }} />
      ) : (
        <SunOutlined style={{ fontSize: '18px' }} />
      )}
    </button>
  )
}

export default ThemeToggleSimple


