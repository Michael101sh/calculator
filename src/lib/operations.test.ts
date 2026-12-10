import { describe, expect, it } from 'vitest'
import {
  ERROR_TEXT,
  initialState,
  keyToAction,
  reduce,
  type CalcState,
} from './calculator'

const KEY_FOR_CHAR: Record<string, string> = { C: 'clear', '<': 'backspace' }

/**
 * Presses keys from a string: digits, "." and + - * / = as themselves,
 * "C" for clear and "<" for backspace. Returns the resulting state.
 */
function press(sequence: string, from: CalcState = initialState): CalcState {
  return [...sequence].reduce((state, char) => {
    const action = keyToAction(KEY_FOR_CHAR[char] ?? char)
    if (!action) throw new Error(`Unknown key "${char}"`)
    return reduce(state, action)
  }, from)
}

const display = (sequence: string) => press(sequence).display

describe('addition', () => {
  it('adds two numbers', () => {
    expect(display('2+3=')).toBe('5')
  })

  it('adds decimals without float artifacts', () => {
    expect(display('0.1+0.2=')).toBe('0.3')
    expect(display('1.1+2.2=')).toBe('3.3')
  })

  it('adds a negative left-hand side', () => {
    expect(display('2-5+1=')).toBe('-2')
  })

  it('adds zero', () => {
    expect(display('7+0=')).toBe('7')
    expect(display('0+7=')).toBe('7')
  })

  it('shows the running total when chaining', () => {
    expect(display('1+2+')).toBe('3')
    expect(display('1+2+3+')).toBe('6')
    expect(display('1+2+3=')).toBe('6')
  })
})

describe('subtraction', () => {
  it('subtracts two numbers', () => {
    expect(display('9-4=')).toBe('5')
  })

  it('gives a negative result', () => {
    expect(display('2-5=')).toBe('-3')
  })

  it('gives zero, not negative zero', () => {
    expect(display('4-4=')).toBe('0')
  })

  it('subtracts decimals without float artifacts', () => {
    expect(display('0.3-0.1=')).toBe('0.2')
    expect(display('1-0.9=')).toBe('0.1')
  })

  it('subtracts from a negative result', () => {
    expect(display('2-5-3=')).toBe('-6')
  })
})

describe('multiplication', () => {
  it('multiplies two numbers', () => {
    expect(display('6*7=')).toBe('42')
  })

  it('multiplies by zero', () => {
    expect(display('5*0=')).toBe('0')
    expect(display('0*5=')).toBe('0')
  })

  it('multiplies decimals without float artifacts', () => {
    expect(display('0.1*3=')).toBe('0.3')
    expect(display('4.35*100=')).toBe('435')
  })

  it('multiplies a negative result', () => {
    expect(display('2-5*4=')).toBe('-12')
  })

  it('does not show negative zero', () => {
    expect(display('0-3*0=')).toBe('0')
  })

  it('switches large results to exponent notation', () => {
    // 9.99999999998e23 does not fit the display, so digits are dropped.
    expect(display('999999999999*999999999999=')).toBe('1e24')
  })

  it('shows Error when the result overflows', () => {
    let state = press('999999999999*999999999999=')
    for (let i = 0; i < 30 && !state.error; i++) {
      state = press('*999999999999=', state)
    }
    expect(state.display).toBe(ERROR_TEXT)
  })
})

describe('division', () => {
  it('divides two numbers', () => {
    expect(display('8/2=')).toBe('4')
  })

  it('rounds repeating decimals to 12 significant digits', () => {
    expect(display('1/3=')).toBe('0.333333333333')
    expect(display('2/3=')).toBe('0.666666666667')
  })

  it('divides zero by a number', () => {
    expect(display('0/5=')).toBe('0')
  })

  it('gives a negative result', () => {
    expect(display('2-5/2=')).toBe('-1.5')
  })

  it('shows Error when dividing by zero', () => {
    const state = press('5/0=')
    expect(state.display).toBe(ERROR_TEXT)
    expect(state.error).toBe(true)
  })

  it('shows Error for zero divided by zero', () => {
    expect(display('0/0=')).toBe(ERROR_TEXT)
  })

  it('shows Error for decimal zero ("0.0")', () => {
    expect(display('5/0.0=')).toBe(ERROR_TEXT)
  })

  it('shows Error when an operator triggers the division by zero', () => {
    expect(display('5/0+')).toBe(ERROR_TEXT)
    expect(display('5/0*')).toBe(ERROR_TEXT)
  })

  it('shows Error when "=" follows the operator with no right-hand side typed', () => {
    expect(display('0/=')).toBe(ERROR_TEXT)
  })

  it('does not treat a tiny non-zero divisor as zero', () => {
    expect(display('1/0.000001=')).toBe('1000000')
  })
})

describe('error state', () => {
  it('clears on the next digit and starts a fresh number', () => {
    expect(press('5/0=7')).toEqual({ ...press('7'), history: '5 ÷ 0 =' })
    expect(display('5/0=7')).toBe('7')
  })

  it('clears on the next decimal point', () => {
    expect(display('5/0=.')).toBe('0.')
  })

  it('drops the old operation when a digit clears it', () => {
    expect(display('5/0=7+1=')).toBe('8')
  })

  it('ignores operators', () => {
    expect(press('5/0=+').error).toBe(true)
    expect(display('5/0=*')).toBe(ERROR_TEXT)
  })

  it('ignores equals', () => {
    expect(display('5/0==')).toBe(ERROR_TEXT)
  })

  it('ignores backspace', () => {
    expect(display('5/0=<')).toBe(ERROR_TEXT)
  })

  it('is cleared by C', () => {
    expect(press('5/0=C')).toEqual(initialState)
  })
})

describe('immediate execution', () => {
  it('evaluates left to right with no precedence', () => {
    expect(display('2+3*4=')).toBe('20')
    expect(display('2+3*4/5=')).toBe('4')
    expect(display('10-2*3=')).toBe('24')
  })

  it('shows each intermediate result when an operator is pressed', () => {
    expect(display('2+3*')).toBe('5')
    expect(display('2+3*4/')).toBe('20')
  })
})

describe('operator replacement', () => {
  it('replaces the pending operator when two are pressed in a row', () => {
    expect(display('2+*3=')).toBe('6')
    expect(display('8*/2=')).toBe('4')
    expect(display('5+-2=')).toBe('3')
  })

  it('does not evaluate when replacing the operator', () => {
    expect(display('2+*')).toBe('2')
  })

  it('replaces repeatedly', () => {
    expect(display('2+-*/4=')).toBe('0.5')
  })

  it('replaces the operator after a chained result', () => {
    expect(display('2+3+*2=')).toBe('10')
  })
})

describe('equals', () => {
  it('does nothing without a pending operation', () => {
    expect(press('=')).toEqual(initialState)
    expect(display('5=')).toBe('5')
  })

  it('does nothing when pressed again', () => {
    expect(display('2+3==')).toBe('5')
    expect(press('2+3==')).toEqual(press('2+3='))
  })

  it('uses the displayed value when no right-hand side is typed', () => {
    expect(display('2+=')).toBe('4')
    expect(display('3*=')).toBe('9')
  })
})

describe('continuing after a result', () => {
  it('starts a new number when a digit follows equals', () => {
    expect(display('2+3=4')).toBe('4')
    expect(display('2+3=4+1=')).toBe('5')
  })

  it('starts "0." when a decimal point follows equals', () => {
    expect(display('2+3=.')).toBe('0.')
  })

  it('continues with the result when an operator follows equals', () => {
    expect(display('2+3=*4=')).toBe('20')
  })

  it('continues from a negative result', () => {
    expect(display('2-5=*2=')).toBe('-6')
  })

  it('starts a new number after an operator', () => {
    expect(display('2+')).toBe('2')
    expect(display('2+3')).toBe('3')
    expect(display('2+0')).toBe('0')
  })

  it('allows a decimal right-hand side', () => {
    expect(display('2+.5=')).toBe('2.5')
  })
})

describe('clear and backspace with operations', () => {
  it('C wipes a pending operation', () => {
    expect(press('2+3C')).toEqual(initialState)
    expect(display('2+C5=')).toBe('5')
  })

  it('backspace edits the right-hand side', () => {
    expect(display('2+35<=')).toBe('5')
    expect(display('2+3<4=')).toBe('6')
  })

  it('backspace falls back to 0 on the right-hand side', () => {
    expect(display('2+3<=')).toBe('2')
  })

  it('backspace does not edit a result', () => {
    expect(display('2+3=<')).toBe('5')
  })

  it('backspace does not edit the left-hand side after an operator', () => {
    expect(display('25+<')).toBe('25')
  })

  it('backspace does not edit an intermediate result', () => {
    expect(display('2+3+<')).toBe('5')
  })
})

describe('negative number entry', () => {
  it('shows the minus when "−" is the first key', () => {
    expect(display('-')).toBe('-0')
    expect(display('-5')).toBe('-5')
    expect(display('-12.5')).toBe('-12.5')
  })

  it('uses the typed negative number in the calculation', () => {
    expect(display('-5+3=')).toBe('-2')
    expect(display('-5*2=')).toBe('-10')
    expect(display('-5-5=')).toBe('-10')
  })

  it('works after clear and after a typed zero', () => {
    expect(display('5C-3')).toBe('-3')
    expect(display('0-3')).toBe('-3')
  })

  it('lets backspace remove the minus', () => {
    expect(display('-<')).toBe('0')
    expect(display('-5<')).toBe('0')
    expect(display('-12<')).toBe('-1')
  })

  it('still subtracts after a number', () => {
    expect(display('5-')).toBe('5')
    expect(display('5-3=')).toBe('2')
  })

  it('still subtracts after a result', () => {
    expect(display('2+3=-1=')).toBe('4')
  })
})

describe('negative number after an operator', () => {
  it('shows the minus after an operator', () => {
    expect(display('2*-')).toBe('-0')
    expect(display('2*-3')).toBe('-3')
    expect(display('2*-.5')).toBe('-0.5')
  })

  it('uses the negative number as the right-hand side', () => {
    expect(display('2*-3=')).toBe('-6')
    expect(display('2+-3=')).toBe('-1')
    expect(display('2--3=')).toBe('5')
    expect(display('6/-3=')).toBe('-2')
  })

  it('keeps the history on the operator until a digit is typed', () => {
    expect(press('2*-').history).toBe('2 ×')
    expect(press('2*-3=').history).toBe('2 × -3 =')
  })

  it('chains from a negative right-hand side', () => {
    expect(display('2*-3+')).toBe('-6')
    expect(display('2*-3+10=')).toBe('4')
  })

  it('works after an intermediate result', () => {
    expect(display('2+3*-2=')).toBe('-10')
  })

  it('lets backspace remove the sign and restores the left-hand side', () => {
    expect(display('2*-<')).toBe('2')
    expect(display('2*-<3=')).toBe('6')
    expect(press('2*-<').fresh).toBe(true)
  })

  it('treats a typed zero after the sign as a number', () => {
    expect(display('2*-0=')).toBe('0')
    expect(display('2*-0+')).toBe('0')
  })
})

describe('operator after a lone sign', () => {
  it('replaces the pending operator', () => {
    expect(display('2*-+')).toBe('2')
    expect(press('2*-+').history).toBe('2 +')
    expect(display('2*-+3=')).toBe('5')
  })

  it('replaces the pending operator with "−"', () => {
    expect(display('2*--')).toBe('2')
    expect(display('2*--3=')).toBe('-1')
  })

  it('acts on 0 at the start', () => {
    expect(display('-+')).toBe('0')
    expect(press('-+').history).toBe('0 +')
    expect(display('-+3=')).toBe('3')
  })

  it('treats a second "−" at the start as subtraction from 0', () => {
    expect(display('--')).toBe('0')
    expect(press('--').history).toBe('0 −')
    expect(display('--5=')).toBe('-5')
  })

  it('drops the sign on "=" with nothing to calculate', () => {
    expect(display('-=')).toBe('0')
    expect(press('-=').signOnly).toBe(false)
  })

  it('uses the left-hand side on "=" after an operator and a sign', () => {
    expect(display('2*-=')).toBe('4')
  })

  it('does not leave a stale sign after typing digits', () => {
    expect(press('-5').signOnly).toBe(false)
    expect(press('2*-3').signOnly).toBe(false)
  })
})

describe('continuing from a rounded result', () => {
  it('keeps the stored digits when the display is shortened', () => {
    // 999999999999 × 999999999999 = 9.99999999998e23, shown as 1e24.
    expect(display('999999999999*999999999999=')).toBe('1e24')
    expect(display('999999999999*999999999999=/100000000000=')).toBe('9999999999980')
  })

  it('keeps the stored digits for "=" right after an operator', () => {
    expect(display('999999999999*999999999999=+=')).toBe('2e24')
    expect(press('999999999999*999999999999=+').accumulator).toBe(9.99999999998e23)
  })

  it('uses what was typed once a new number is entered', () => {
    expect(display('999999999999*999999999999=5+1=')).toBe('6')
  })

  it('ignores "=" after a result without changing anything', () => {
    const done = press('2+3=')
    expect(reduce(done, { type: 'equals' })).toEqual(done)
  })
})

describe('history', () => {
  const history = (sequence: string) => press(sequence).history

  it('is empty at the start and after clear', () => {
    expect(history('')).toBe('')
    expect(history('2+3=C')).toBe('')
  })

  it('stays empty while a first number is typed', () => {
    expect(history('123')).toBe('')
  })

  it('shows the pending operation', () => {
    expect(history('2+')).toBe('2 +')
    expect(history('2+6')).toBe('2 +')
  })

  it('shows the completed expression after equals', () => {
    expect(history('2+6=')).toBe('2 + 6 =')
    expect(history('9-4=')).toBe('9 − 4 =')
    expect(history('6*7=')).toBe('6 × 7 =')
    expect(history('8/2=')).toBe('8 ÷ 2 =')
  })

  it('shows the running total when chaining', () => {
    expect(history('2+3*')).toBe('5 ×')
    expect(history('2+3*4=')).toBe('5 × 4 =')
  })

  it('follows a replaced operator', () => {
    expect(history('2+*')).toBe('2 ×')
  })

  it('shows the used value for "2 + ="', () => {
    expect(history('2+=')).toBe('2 + 2 =')
  })

  it('formats numbers like the display', () => {
    expect(history('0.10+0.2=')).toBe('0.1 + 0.2 =')
    expect(history('2-5=')).toBe('2 − 5 =')
    expect(history('2-5+1=')).toBe('-3 + 1 =')
  })

  it('keeps the last expression while a new number is typed', () => {
    expect(history('2+6=4')).toBe('2 + 6 =')
  })

  it('is replaced when an operator continues from a result', () => {
    expect(history('2+6=*')).toBe('8 ×')
  })

  it('is kept by backspace and by ignored equals', () => {
    expect(history('2+6==')).toBe('2 + 6 =')
    expect(history('2+6=<')).toBe('2 + 6 =')
  })

  it('shows the failing expression on division by zero', () => {
    expect(history('5/0=')).toBe('5 ÷ 0 =')
    expect(history('5/0+')).toBe('5 ÷ 0 =')
  })

  it('keeps the failing expression until the error is replaced', () => {
    expect(history('5/0=7')).toBe('5 ÷ 0 =')
    expect(history('5/0=7+')).toBe('7 +')
  })

  it('works with a negative first number', () => {
    expect(history('-5+')).toBe('-5 +')
    expect(history('-5+3=')).toBe('-5 + 3 =')
  })
})
