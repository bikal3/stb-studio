import { render, screen, fireEvent } from '@testing-library/react'
import SpinWheel from '@/components/spin/SpinWheel'

describe('SpinWheel', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => jest.restoreAllMocks())

  it('shows the prize when the wheel stops, then locks', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0) // first segment, 15% off
    const { container } = render(<SpinWheel />)
    const button = screen.getByRole('button', { name: /spin/i })

    fireEvent.click(button)
    fireEvent.transitionEnd(container.querySelector('svg')!)

    expect(screen.getByText('15% off your first tattoo')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /claim on whatsapp/i })).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me'),
    )
    expect(localStorage.getItem('stb-wheel-result')).toBe('15-off')

    // A second tap explains the one-spin rule instead of spinning.
    expect(screen.queryByText(/already spun/i)).not.toBeInTheDocument()
    fireEvent.click(button)
    expect(screen.getByText(/already spun/i)).toBeInTheDocument()
    expect(screen.getByText('15% off your first tattoo')).toBeInTheDocument()
  })

  it('lets "Spin Again" spin again', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.15) // second segment, spin again
    const { container } = render(<SpinWheel />)

    fireEvent.click(screen.getByRole('button'))
    fireEvent.transitionEnd(container.querySelector('svg')!)

    expect(screen.getByText(/spin again!/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /spin/i })).toBeEnabled()
    expect(localStorage.getItem('stb-wheel-result')).toBeNull()
  })
})
