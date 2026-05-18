import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'

// Simple Button component for testing
const Button = ({ children, onClick, variant = 'primary', disabled = false }: {
    children: React.ReactNode
    onClick?: () => void
    variant?: 'primary' | 'secondary'
    disabled?: boolean
}) => {
    const baseClasses = 'px-4 py-2 rounded font-medium transition-colors'
    const variantClasses = variant === 'primary'
        ? 'bg-blue-600 text-white hover:bg-blue-700'
        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
    const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : ''

    return (
        <button
            className={`${baseClasses} ${variantClasses} ${disabledClasses}`}
            onClick={onClick}
            disabled={disabled}
        >
            {children}
        </button>
    )
}

describe('Button Component', () => {
    it('renders button with text', () => {
        render(<Button>Click me</Button>)
        expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
    })

    it('calls onClick when clicked', () => {
        const handleClick = jest.fn()
        render(<Button onClick={handleClick}>Click me</Button>)

        fireEvent.click(screen.getByRole('button'))
        expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('applies primary variant styles by default', () => {
        render(<Button>Primary Button</Button>)
        const button = screen.getByRole('button')
        expect(button).toHaveClass('bg-blue-600', 'text-white')
    })

    it('applies secondary variant styles', () => {
        render(<Button variant="secondary">Secondary Button</Button>)
        const button = screen.getByRole('button')
        expect(button).toHaveClass('bg-gray-200', 'text-gray-800')
    })

    it('disables button when disabled prop is true', () => {
        render(<Button disabled>Disabled Button</Button>)
        const button = screen.getByRole('button')
        expect(button).toBeDisabled()
        expect(button).toHaveClass('opacity-50', 'cursor-not-allowed')
    })

    it('does not call onClick when disabled', () => {
        const handleClick = jest.fn()
        render(<Button onClick={handleClick} disabled>Disabled Button</Button>)

        fireEvent.click(screen.getByRole('button'))
        expect(handleClick).not.toHaveBeenCalled()
    })
})
