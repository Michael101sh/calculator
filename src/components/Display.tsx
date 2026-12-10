type DisplayProps = {
  value: string
  /** Last expression, e.g. "2 + 6 =". Empty when there is none. */
  history: string
}

// Longer values step down in size so the longest display fits the panel:
// "-0.333333333333" is 15 characters (see MAX_DISPLAY_CHARS in lib/format).
function valueSize(length: number): string {
  if (length <= 6) return 'text-6xl'
  if (length <= 8) return 'text-5xl'
  if (length <= 10) return 'text-4xl'
  if (length <= 12) return 'text-3xl'
  return 'text-2xl'
}

// Two 15-character numbers plus an operator and "=" is 35 characters.
function historySize(length: number): string {
  if (length <= 24) return 'text-sm'
  if (length <= 30) return 'text-xs'
  return 'text-[11px]'
}

export default function Display({ value, history }: DisplayProps) {
  return (
    <div className="flex h-28 flex-col justify-between overflow-hidden rounded-xl bg-lcd px-5 pt-2.5 pb-3 shadow-[inset_0_3px_6px_rgba(28,42,28,0.35)]">
      <p
        className={`h-5 text-right font-mono whitespace-nowrap text-lcd-ink/60 tabular-nums ${historySize(history.length)}`}
      >
        {history}
      </p>
      <output
        className={`self-end font-mono font-medium tabular-nums tracking-tight text-lcd-ink ${valueSize(value.length)}`}
      >
        {value}
      </output>
    </div>
  )
}
