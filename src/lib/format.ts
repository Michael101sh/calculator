/** Significant digits kept in any result. */
export const MAX_SIGNIFICANT_DIGITS = 12

/**
 * Longest string a result may take on the display: sign, leading 0, decimal
 * point and 12 digits (e.g. "-0.333333333333").
 */
export const MAX_DISPLAY_CHARS = 15

/** Rounds away float artifacts: 0.1 + 0.2 becomes 0.3. */
export function roundResult(n: number): number {
  return Number(n.toPrecision(MAX_SIGNIFICANT_DIGITS))
}

/**
 * Formats a finite number for the display. Rounds to 12 significant digits,
 * uses plain notation when it fits, and falls back to exponent notation
 * ("1e15", "1.5e-7") with as many digits as fit otherwise.
 */
export function formatNumber(n: number): string {
  const rounded = roundResult(n)
  const plain = String(rounded)
  if (!plain.includes('e') && plain.length <= MAX_DISPLAY_CHARS) return plain

  for (let digits = MAX_SIGNIFICANT_DIGITS - 1; digits >= 0; digits--) {
    const [mantissa, exponent] = rounded.toExponential(digits).split('e')
    const trimmed = mantissa.includes('.')
      ? mantissa.replace(/\.?0+$/, '')
      : mantissa
    const text = `${trimmed}e${Number(exponent)}`
    if (text.length <= MAX_DISPLAY_CHARS) return text
  }
  return String(rounded)
}
