import { KEYS, type KeyKind } from './keypadKeys'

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
          aria-label={key.ariaLabel}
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
