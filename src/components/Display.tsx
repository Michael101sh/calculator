type DisplayProps = {
  value: string
}

export default function Display({ value }: DisplayProps) {
  return (
    <div
      className="flex h-28 items-end justify-end overflow-hidden rounded-xl bg-lcd px-5 pb-3 shadow-[inset_0_3px_6px_rgba(28,42,28,0.35)]"
    >
      <output className="font-mono text-6xl font-medium tabular-nums tracking-tight text-lcd-ink">
        {value}
      </output>
    </div>
  )
}
