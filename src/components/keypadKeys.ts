// Layout only: ids are what the logic layer receives (see keyToAction in lib/calculator).
// A key's accessible name is its visible label, so voice control ("click ÷") and
// screen readers agree. Only keys whose label is not readable text set ariaLabel.
export type KeyKind = 'digit' | 'operator' | 'clear' | 'equals' | 'utility'

export type KeyDef = {
  id: string
  label: string
  /** Set only when the visible label is an icon, not text. */
  ariaLabel?: string
  kind: KeyKind
  span?: 2
}

export const KEYS: KeyDef[] = [
  { id: 'clear', label: 'C', kind: 'clear', span: 2 },
  { id: 'backspace', label: '⌫', ariaLabel: 'Backspace', kind: 'utility' },
  { id: '/', label: '÷', kind: 'operator' },
  { id: '7', label: '7', kind: 'digit' },
  { id: '8', label: '8', kind: 'digit' },
  { id: '9', label: '9', kind: 'digit' },
  { id: '*', label: '×', kind: 'operator' },
  { id: '4', label: '4', kind: 'digit' },
  { id: '5', label: '5', kind: 'digit' },
  { id: '6', label: '6', kind: 'digit' },
  { id: '-', label: '−', kind: 'operator' },
  { id: '1', label: '1', kind: 'digit' },
  { id: '2', label: '2', kind: 'digit' },
  { id: '3', label: '3', kind: 'digit' },
  { id: '+', label: '+', kind: 'operator' },
  { id: '0', label: '0', kind: 'digit', span: 2 },
  { id: '.', label: '.', kind: 'digit' },
  { id: '=', label: '=', kind: 'equals' },
]
