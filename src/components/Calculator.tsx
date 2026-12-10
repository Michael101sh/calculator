import Display from './Display'
import Keypad from './Keypad'

// UI shell only: no calculation logic is wired up yet.
export default function Calculator() {
  return (
    <section
      aria-label="Calculator"
      className="w-full max-w-xs rounded-3xl bg-body p-5 shadow-[0_6px_0_var(--color-body-edge),0_24px_40px_-12px_rgba(38,53,79,0.35)]"
    >
      <div className="mb-5">
        <Display value="0" />
      </div>
      <Keypad onKey={() => {}} />
    </section>
  )
}
