// Layout only: ids are what the logic layer receives (see keyToAction in lib/calculator).
export type KeyKind = 'digit' | 'operator' | 'clear' | 'equals' | 'utility'

export type KeyDef = {
  id: string
  label: string
  name: string
  kind: KeyKind
  span?: 2
}

export const KEYS: KeyDef[] = [
  { id: 'clear', label: 'C', name: 'Clear', kind: 'clear', span: 2 },
  { id: 'backspace', label: '⌫', name: 'Backspace', kind: 'utility' },
  { id: '/', label: '÷', name: 'Divide', kind: 'operator' },
  { id: '7', label: '7', name: '7', kind: 'digit' },
  { id: '8', label: '8', name: '8', kind: 'digit' },
  { id: '9', label: '9', name: '9', kind: 'digit' },
  { id: '*', label: '×', name: 'Multiply', kind: 'operator' },
  { id: '4', label: '4', name: '4', kind: 'digit' },
  { id: '5', label: '5', name: '5', kind: 'digit' },
  { id: '6', label: '6', name: '6', kind: 'digit' },
  { id: '-', label: '−', name: 'Subtract', kind: 'operator' },
  { id: '1', label: '1', name: '1', kind: 'digit' },
  { id: '2', label: '2', name: '2', kind: 'digit' },
  { id: '3', label: '3', name: '3', kind: 'digit' },
  { id: '+', label: '+', name: 'Add', kind: 'operator' },
  { id: '0', label: '0', name: '0', kind: 'digit', span: 2 },
  { id: '.', label: '.', name: 'Decimal point', kind: 'digit' },
  { id: '=', label: '=', name: 'Equals', kind: 'equals' },
]
