/** Longest number the user can type, in digits (matches the 12 significant digits shown). */
export const MAX_DIGITS = 12

export type CalcState = {
  display: string
}

export type Action =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'clear' }
  | { type: 'backspace' }

export const initialState: CalcState = { display: '0' }

function digitCount(display: string): number {
  return display.replace(/[^0-9]/g, '').length
}

function inputDigit(state: CalcState, digit: string): CalcState {
  const { display } = state
  if (display === '0') return { ...state, display: digit }
  if (display === '-0') return { ...state, display: '-' + digit }
  if (digitCount(display) >= MAX_DIGITS) return state
  return { ...state, display: display + digit }
}

function inputDecimal(state: CalcState): CalcState {
  const { display } = state
  if (display.includes('.') || digitCount(display) >= MAX_DIGITS) return state
  return { ...state, display: display + '.' }
}

function backspace(state: CalcState): CalcState {
  const next = state.display.slice(0, -1)
  const display = next === '' || next === '-' || next === '-0' ? '0' : next
  return { ...state, display }
}

export function reduce(state: CalcState, action: Action): CalcState {
  switch (action.type) {
    case 'digit':
      return inputDigit(state, action.digit)
    case 'decimal':
      return inputDecimal(state)
    case 'clear':
      return initialState
    case 'backspace':
      return backspace(state)
  }
}

/** Maps a keypad key id to an action, or null when the key has no action yet. */
export function keyToAction(id: string): Action | null {
  if (/^[0-9]$/.test(id)) return { type: 'digit', digit: id }
  switch (id) {
    case '.':
      return { type: 'decimal' }
    case 'clear':
      return { type: 'clear' }
    case 'backspace':
      return { type: 'backspace' }
    default:
      return null
  }
}
