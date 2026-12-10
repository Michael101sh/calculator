import { useReducer } from 'react'
import { initialState, keyToAction, reduce } from '../lib/calculator'
import Display from './Display'
import Keypad from './Keypad'

export default function Calculator() {
  const [state, dispatch] = useReducer(reduce, initialState)

  function handleKey(id: string) {
    const action = keyToAction(id)
    if (action) dispatch(action)
  }

  return (
    <section
      aria-label="Calculator"
      className="w-full max-w-xs rounded-3xl bg-body p-5 shadow-[0_6px_0_var(--color-body-edge),0_24px_40px_-12px_rgba(38,53,79,0.35)]"
    >
      <div className="mb-5">
        <Display value={state.display} history={state.history} />
      </div>
      <Keypad onKey={handleKey} />
    </section>
  )
}
