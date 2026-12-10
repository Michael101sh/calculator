import { formatNumber, roundResult } from './format'

/** Longest number the user can type, in digits (matches the 12 significant digits shown). */
export const MAX_DIGITS = 12

export const ERROR_TEXT = 'Error'

export type Operator = 'add' | 'subtract' | 'multiply' | 'divide'

const SYMBOLS: Record<Operator, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
}

export type CalcState = {
  /** What the display shows: the number being typed, a result, or "Error". */
  display: string
  /** Left-hand side of the pending operation. */
  accumulator: number | null
  /** Operation waiting for its right-hand side. */
  operator: Operator | null
  /** True when the next digit starts a new number instead of extending the display. */
  fresh: boolean
  /**
   * True while only a minus sign has been typed for the next number
   * ("−" as the first key, or right after an operator). The display shows "-0".
   */
  signOnly: boolean
  error: boolean
  /** The last expression, shown above the display: "2 +" while pending, "2 + 6 =" once done. */
  history: string
}

export type Action =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'equals' }
  | { type: 'clear' }
  | { type: 'backspace' }

export const initialState: CalcState = {
  display: '0',
  accumulator: null,
  operator: null,
  fresh: false,
  signOnly: false,
  error: false,
  history: '',
}

function errorState(history: string): CalcState {
  return {
    display: ERROR_TEXT,
    accumulator: null,
    operator: null,
    fresh: true,
    signOnly: false,
    error: true,
    history,
  }
}

function pendingText(value: number, operator: Operator): string {
  return `${formatNumber(value)} ${SYMBOLS[operator]}`
}

function completedText(left: number, operator: Operator, right: number): string {
  return `${pendingText(left, operator)} ${formatNumber(right)} =`
}

function digitCount(display: string): number {
  return display.replace(/[^0-9]/g, '').length
}

/** Returns null when the result is not a usable number (division by zero, overflow). */
function compute(left: number, operator: Operator, right: number): number | null {
  let result: number
  switch (operator) {
    case 'add':
      result = left + right
      break
    case 'subtract':
      result = left - right
      break
    case 'multiply':
      result = left * right
      break
    case 'divide':
      if (right === 0) return null
      result = left / right
      break
  }
  return Number.isFinite(result) ? roundResult(result) : null
}

function inputDigit(state: CalcState, digit: string): CalcState {
  // Starting a new number also clears an error and any leftover operation.
  if (state.fresh) {
    return { ...state, display: digit, fresh: false, error: false }
  }
  const { display } = state
  if (display === '0') return { ...state, display: digit }
  if (display === '-0') return { ...state, display: '-' + digit, signOnly: false }
  if (digitCount(display) >= MAX_DIGITS) return state
  return { ...state, display: display + digit }
}

function inputDecimal(state: CalcState): CalcState {
  if (state.fresh) {
    return { ...state, display: '0.', fresh: false, error: false }
  }
  const { display } = state
  if (display.includes('.') || digitCount(display) >= MAX_DIGITS) return state
  return { ...state, display: display + '.', signOnly: false }
}

function backspace(state: CalcState): CalcState {
  if (state.signOnly) {
    // Remove the sign: back to "no number typed yet".
    if (state.operator !== null && state.accumulator !== null) {
      return {
        ...state,
        display: formatNumber(state.accumulator),
        fresh: true,
        signOnly: false,
      }
    }
    return { ...state, display: '0', signOnly: false }
  }
  // Results and the left operand are not editable.
  if (state.fresh) return state
  const next = state.display.slice(0, -1)
  const display = next === '' || next === '-' || next === '-0' ? '0' : next
  return { ...state, display }
}

function chooseOperator(state: CalcState, operator: Operator): CalcState {
  if (state.error) return state

  // "−" with no number typed yet starts a negative number: as the first key
  // ("−5"), or after an operator ("2 × −3").
  const atStart = state.operator === null && !state.fresh && state.display === '0'
  const awaitingOperand = state.operator !== null && state.fresh
  if (operator === 'subtract' && !state.signOnly && (atStart || awaitingOperand)) {
    return { ...state, display: '-0', fresh: false, signOnly: true }
  }

  // An operator pressed after a lone sign cancels the sign: it replaces the
  // pending operator, or acts on 0 at the start.
  if (state.signOnly) {
    const left = state.operator !== null ? (state.accumulator ?? 0) : 0
    return {
      ...state,
      display: formatNumber(left),
      accumulator: left,
      operator,
      fresh: true,
      signOnly: false,
      history: pendingText(left, operator),
    }
  }

  // No right-hand side typed yet: just swap the pending operator.
  if (state.operator && state.accumulator !== null && state.fresh) {
    return {
      ...state,
      operator,
      history: pendingText(state.accumulator, operator),
    }
  }

  // Continuing from a result uses its stored value, not the shortened text.
  const current =
    state.operator === null && state.fresh && state.accumulator !== null
      ? state.accumulator
      : Number(state.display)
  if (state.operator === null || state.accumulator === null) {
    return {
      ...state,
      accumulator: current,
      operator,
      fresh: true,
      history: pendingText(current, operator),
    }
  }
  const result = compute(state.accumulator, state.operator, current)
  if (result === null) {
    return errorState(completedText(state.accumulator, state.operator, current))
  }
  return {
    display: formatNumber(result),
    accumulator: result,
    operator,
    fresh: true,
    signOnly: false,
    error: false,
    history: pendingText(result, operator),
  }
}

function equals(state: CalcState): CalcState {
  if (state.error) return state
  if (state.operator === null || state.accumulator === null) {
    // A lone sign with nothing to calculate: drop it.
    return state.signOnly ? { ...state, display: '0', signOnly: false } : state
  }
  // With no right-hand side typed, the left-hand side is used ("2 + =" gives 4).
  const right =
    state.fresh || state.signOnly ? state.accumulator : Number(state.display)
  const history = completedText(state.accumulator, state.operator, right)
  const result = compute(state.accumulator, state.operator, right)
  if (result === null) return errorState(history)
  return {
    display: formatNumber(result),
    // Kept so that an operator pressed next continues from the exact result.
    accumulator: result,
    operator: null,
    fresh: true,
    signOnly: false,
    error: false,
    history,
  }
}

export function reduce(state: CalcState, action: Action): CalcState {
  switch (action.type) {
    case 'digit':
      return inputDigit(state, action.digit)
    case 'decimal':
      return inputDecimal(state)
    case 'operator':
      return chooseOperator(state, action.operator)
    case 'equals':
      return equals(state)
    case 'clear':
      return initialState
    case 'backspace':
      return backspace(state)
  }
}

/** Maps a keypad key id to an action, or null for an unknown key. */
export function keyToAction(id: string): Action | null {
  if (/^[0-9]$/.test(id)) return { type: 'digit', digit: id }
  switch (id) {
    case '.':
      return { type: 'decimal' }
    case '+':
      return { type: 'operator', operator: 'add' }
    case '-':
      return { type: 'operator', operator: 'subtract' }
    case '*':
      return { type: 'operator', operator: 'multiply' }
    case '/':
      return { type: 'operator', operator: 'divide' }
    case '=':
      return { type: 'equals' }
    case 'clear':
      return { type: 'clear' }
    case 'backspace':
      return { type: 'backspace' }
    default:
      return null
  }
}
