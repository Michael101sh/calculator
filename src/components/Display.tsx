type DisplayProps = {
  value: string
}

// Longer values step down in size so the longest display fits the panel:
// 12 digits plus a leading "-" and a decimal point is 14 characters.
function sizeClass(length: number): string {
  if (length <= 6) return 'text-6xl'
  if (length <= 8) return 'text-5xl'
  if (length <= 10) return 'text-4xl'
  if (length <= 12) return 'text-3xl'
  return 'text-2xl'
}

export default function Display({ value }: DisplayProps) {
  return (
    <div className="flex h-28 items-end justify-end overflow-hidden rounded-xl bg-lcd px-5 pb-3 shadow-[inset_0_3px_6px_rgba(28,42,28,0.35)]">
      <output
        className={`font-mono font-medium tabular-nums tracking-tight text-lcd-ink ${sizeClass(value.length)}`}
      >
        {value}
      </output>
    </div>
  )
}
