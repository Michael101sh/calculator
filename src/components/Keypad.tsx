type KeyKind = 'digit' | 'operator' | 'clear' | 'equals' | 'utility'

export type KeyDef = {
  id: string
  label: string
  name: string
  kind: KeyKind
  span?: 2
}

// Layout only: ids are what the logic layer will receive in later steps.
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

const KIND_STYLES: Record<KeyKind, string> = {
  digit: 'bg-key text-neutral-900 shadow-[0_4px_0_var(--color-key-edge)]',
  utility: 'bg-key text-neutral-900 shadow-[0_4px_0_var(--color-key-edge)]',
  operator: 'bg-ink text-white shadow-[0_4px_0_var(--color-ink-edge)]',
  clear: 'bg-clear text-white shadow-[0_4px_0_var(--color-clear-edge)]',
  equals: 'bg-equals text-neutral-900 shadow-[0_4px_0_var(--color-equals-edge)]',
}

type KeypadProps = {
  onKey: (id: string) => void
}

export default function Keypad({ onKey }: KeypadProps) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {KEYS.map((key) => (
        <button
          key={key.id}
          type="button"
          aria-label={key.name}
          onClick={() => onKey(key.id)}
          className={`h-16 rounded-xl text-2xl font-semibold outline-offset-2 transition-[translate,box-shadow] focus-visible:outline-3 focus-visible:outline-ink active:translate-y-1 active:shadow-none ${
            key.span === 2 ? 'col-span-2' : ''
          } ${KIND_STYLES[key.kind]}`}
        >
          {key.label}
        </button>
      ))}
    </div>
  )
}
