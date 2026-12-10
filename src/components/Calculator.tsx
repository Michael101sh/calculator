import { useEffect, useReducer } from 'react'
import { initialState, keyToAction, reduce } from '../lib/calculator'
import { keyboardKeyToKeyId } from '../lib/keyboard'
import Display from './Display'
import Keypad from './Keypad'

export default function Calculator() {
  const [state, dispatch] = useReducer(reduce, initialState)

  function handleKey(id: string) {
    const action = keyToAction(id)
    if (action) dispatch(action)
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const id = keyboardKeyToKeyId(event)
      if (id === null) return
      // Stops "/" opening quick find, and Enter clicking a focused keypad button.
      event.preventDefault()
      const action = keyToAction(id)
      if (action) dispatch(action)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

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
