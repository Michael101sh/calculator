import { describe, expect, it } from 'vitest'
import {
  initialState,
  keyToAction,
  MAX_DIGITS,
  reduce,
  type Action,
  type CalcState,
} from './calculator'

function run(...actions: Action[]): CalcState {
  return actions.reduce(reduce, initialState)
}

const digits = (s: string): Action[] =>
  [...s].map((d) => ({ type: 'digit', digit: d }))

describe('initial state', () => {
  it('shows 0', () => {
    expect(initialState.display).toBe('0')
  })
})

describe('digit input', () => {
  it('replaces the initial 0 with the first digit', () => {
    expect(run(...digits('7')).display).toBe('7')
  })

  it('appends further digits', () => {
    expect(run(...digits('1234')).display).toBe('1234')
  })

  it('does not build leading zeros', () => {
    expect(run(...digits('000')).display).toBe('0')
    expect(run(...digits('0042')).display).toBe('42')
  })

  it('keeps zeros after a non-zero digit', () => {
    expect(run(...digits('100')).display).toBe('100')
  })

  it('ignores digits beyond the maximum length', () => {
    const s = run(...digits('1'.repeat(MAX_DIGITS + 3)))
    expect(s.display).toBe('1'.repeat(MAX_DIGITS))
  })

  it('does not count the decimal point towards the digit limit', () => {
    const s = run(
      ...digits('1'),
      { type: 'decimal' },
      ...digits('1'.repeat(MAX_DIGITS)),
    )
    expect(s.display).toBe('1.' + '1'.repeat(MAX_DIGITS - 1))
  })

  it('does not count a leading minus towards the digit limit', () => {
    const s: CalcState = { ...initialState, display: '-' + '1'.repeat(MAX_DIGITS - 1) }
    expect(reduce(s, { type: 'digit', digit: '2' }).display).toBe(
      '-' + '1'.repeat(MAX_DIGITS - 1) + '2',
    )
  })

  it('replaces a lone negative zero', () => {
    const s: CalcState = { ...initialState, display: '-0' }
    expect(reduce(s, { type: 'digit', digit: '5' }).display).toBe('-5')
  })
})

describe('decimal point', () => {
  it('turns the initial 0 into 0.', () => {
    expect(run({ type: 'decimal' }).display).toBe('0.')
  })

  it('appends to an entered number', () => {
    expect(run(...digits('12'), { type: 'decimal' }).display).toBe('12.')
  })

  it('allows digits after the point, including zeros', () => {
    expect(run({ type: 'decimal' }, ...digits('050')).display).toBe('0.050')
  })

  it('ignores a second decimal point', () => {
    expect(
      run(...digits('1'), { type: 'decimal' }, ...digits('5'), { type: 'decimal' })
        .display,
    ).toBe('1.5')
  })

  it('ignores a repeated decimal point', () => {
    expect(run({ type: 'decimal' }, { type: 'decimal' }).display).toBe('0.')
  })

  it('does not exceed the digit limit', () => {
    const s = run(...digits('1'.repeat(MAX_DIGITS)), { type: 'decimal' })
    expect(s.display).toBe('1'.repeat(MAX_DIGITS))
  })
})

describe('clear', () => {
  it('resets to the initial state', () => {
    expect(run(...digits('123'), { type: 'clear' })).toEqual(initialState)
  })

  it('resets a number with a decimal point', () => {
    expect(
      run(...digits('1'), { type: 'decimal' }, ...digits('5'), { type: 'clear' }),
    ).toEqual(initialState)
  })

  it('is a no-op on the initial state', () => {
    expect(run({ type: 'clear' })).toEqual(initialState)
  })
})

describe('backspace', () => {
  it('removes the last digit', () => {
    expect(run(...digits('123'), { type: 'backspace' }).display).toBe('12')
  })

  it('falls back to 0 when the last digit is removed', () => {
    expect(run(...digits('7'), { type: 'backspace' }).display).toBe('0')
  })

  it('is a no-op on 0', () => {
    expect(run({ type: 'backspace' }).display).toBe('0')
  })

  it('removes a trailing decimal point', () => {
    expect(run(...digits('12'), { type: 'decimal' }, { type: 'backspace' }).display).toBe('12')
  })

  it('turns 0. back into 0', () => {
    expect(run({ type: 'decimal' }, { type: 'backspace' }).display).toBe('0')
  })

  it('lets a decimal point be entered again after removing it', () => {
    expect(
      run(
        ...digits('1'),
        { type: 'decimal' },
        { type: 'backspace' },
        { type: 'decimal' },
      ).display,
    ).toBe('1.')
  })

  it('collapses a lone negative digit to 0', () => {
    const s: CalcState = { ...initialState, display: '-5' }
    expect(reduce(s, { type: 'backspace' }).display).toBe('0')
  })

  it('collapses -0. to 0', () => {
    const s: CalcState = { ...initialState, display: '-0.' }
    expect(reduce(s, { type: 'backspace' }).display).toBe('0')
  })
})

describe('keyToAction', () => {
  it('maps digit keys', () => {
    expect(keyToAction('7')).toEqual({ type: 'digit', digit: '7' })
    expect(keyToAction('0')).toEqual({ type: 'digit', digit: '0' })
  })

  it('maps the decimal, clear and backspace keys', () => {
    expect(keyToAction('.')).toEqual({ type: 'decimal' })
    expect(keyToAction('clear')).toEqual({ type: 'clear' })
    expect(keyToAction('backspace')).toEqual({ type: 'backspace' })
  })

  it('maps operator and equals keys', () => {
    expect(keyToAction('+')).toEqual({ type: 'operator', operator: 'add' })
    expect(keyToAction('-')).toEqual({ type: 'operator', operator: 'subtract' })
    expect(keyToAction('*')).toEqual({ type: 'operator', operator: 'multiply' })
    expect(keyToAction('/')).toEqual({ type: 'operator', operator: 'divide' })
    expect(keyToAction('=')).toEqual({ type: 'equals' })
  })

  it('returns null for unknown keys', () => {
    expect(keyToAction('nope')).toBeNull()
    expect(keyToAction('')).toBeNull()
    expect(keyToAction('12')).toBeNull()
  })
})
