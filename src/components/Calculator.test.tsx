// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import Calculator from './Calculator'
import { KEYS } from './keypadKeys'

afterEach(cleanup)

const shown = () => document.querySelector('output')!.textContent
const history = () => document.querySelector('output')!.previousElementSibling!.textContent

describe('Calculator with the mouse', () => {
  it('calculates by clicking keys', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    for (const name of ['2', '+', '3', '×', '4', '=']) {
      await user.click(screen.getByRole('button', { name }))
    }
    expect(shown()).toBe('20')
    expect(history()).toBe('5 × 4 =')
  })
})

describe('Calculator keys', () => {
  it('renders every key', () => {
    render(<Calculator />)
    expect(screen.getAllByRole('button')).toHaveLength(KEYS.length)
  })

  it('names each key by its visible label, except icon keys', () => {
    render(<Calculator />)
    for (const key of KEYS) {
      const name = key.ariaLabel ?? key.label
      const button = screen.getByRole('button', { name })
      // Label in name: what voice control users say matches what is on the key.
      expect(button.textContent).toBe(key.label)
    }
    expect(KEYS.filter((k) => k.ariaLabel).map((k) => k.id)).toEqual(['backspace'])
  })
})

describe('Calculator with the keyboard', () => {
  it('calculates with digits, operators and Enter', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('2+3*4{Enter}')
    expect(shown()).toBe('20')
  })

  it('accepts "=" as equals and "." as the decimal point', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('0.1+0.2=')
    expect(shown()).toBe('0.3')
  })

  it('divides with "/" and shows Error for division by zero', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('8/2=')
    expect(shown()).toBe('4')
    await user.keyboard('/0=')
    expect(shown()).toBe('Error')
  })

  it('clears the error on the next digit', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('5/0=7')
    expect(shown()).toBe('7')
  })

  it('types a negative number after an operator', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('2*-3{Enter}')
    expect(shown()).toBe('-6')
    expect(history()).toBe('2 × -3 =')
  })

  it('removes the last digit with Backspace', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('123{Backspace}')
    expect(shown()).toBe('12')
  })

  it('clears with Escape', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('2+3{Escape}')
    expect(shown()).toBe('0')
    expect(history()).toBe('')
  })

  it('ignores keys that are not calculator keys', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('1a b{Shift}{ArrowUp}2')
    expect(shown()).toBe('12')
  })

  it('ignores shortcuts that use Ctrl', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('{Control>}5{/Control}')
    expect(shown()).toBe('0')
  })

  it('runs Enter once when a keypad button has focus', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    // Clicking leaves the "7" button focused. Enter must not press it.
    await user.click(screen.getByRole('button', { name: '7' }))
    await user.keyboard('+{Enter}')
    expect(shown()).toBe('14')
  })

  it('mixes mouse and keyboard input', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('9')
    await user.click(screen.getByRole('button', { name: '−' }))
    await user.keyboard('4{Enter}')
    expect(shown()).toBe('5')
  })
})

describe('Calculator cleanup', () => {
  it('stops listening to the keyboard when unmounted', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Calculator />)
    unmount()
    const events: string[] = []
    const record = (e: KeyboardEvent) => events.push(String(e.defaultPrevented))
    window.addEventListener('keydown', record)
    await user.keyboard('5')
    window.removeEventListener('keydown', record)
    expect(events).toEqual(['false'])
  })
})
