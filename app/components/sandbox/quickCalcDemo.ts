import { useEffect, type RefObject } from 'react'

import { DEFAULT_SANDBOX_INPUT, DEMO_CALC } from '~/sandbox/defaults'
import { useSandboxStore } from '~/sandbox/store'

// One frame of the Quick Calc demo: wait `delayMs`, then show `text`.
export interface DemoStep {
  text: string
  delayMs: number
}

// Timing for the demo. Typing is faster than the parse debounce (300ms in
// VsParseInput), so the calc updates once, when the full text is typed. There
// is no pause mid-calc: a partial calc can pair the new attacker with the old
// defender (Earthquake into Charizard reads 0%), which looks broken.
export const DEMO_TIMING = {
  // The default calc stays on screen this long before the erase starts. A key
  // or pointer press in the field during the wait still completes the demo.
  startDelayMs: 2000,
  eraseMs: 15,
  pauseAfterEraseMs: 250,
  typeMinMs: 40,
  typeJitterMs: 35,
} as const


// Builds the frames that erase `from` and then type `to`. Pure (the random
// source is injected) so the timing is unit-testable.
export const buildDemoSteps = (
  from: string,
  to: string,
  random: () => number = Math.random,
): DemoStep[] => {
  const steps: DemoStep[] = []
  for (let i = from.length - 1; i >= 0; i--) {
    steps.push({
      text: from.slice(0, i),
      delayMs: steps.length === 0 ? DEMO_TIMING.startDelayMs : DEMO_TIMING.eraseMs,
    })
  }

  for (let i = 1; i <= to.length; i++) {
    const firstDelay =
      from.length > 0 ? DEMO_TIMING.pauseAfterEraseMs : DEMO_TIMING.startDelayMs
    const typeDelay =
      DEMO_TIMING.typeMinMs + Math.round(random() * DEMO_TIMING.typeJitterMs)
    steps.push({ text: to.slice(0, i), delayMs: i === 1 ? firstDelay : typeDelay })
  }
  return steps
}

// Once per page load: navigating away from / and back does not replay it.
// Set when the first frame actually runs (not when the effect mounts), so a
// StrictMode mount/unmount/mount in dev still plays the demo once.
let demoPlayed = false

// Draws attention to the Quick Calc input on first load: focuses it, erases
// the default calc, and types DEMO_CALC, so the user sees the panels
// and result update as text changes.
//
// The demo runs only if the input still has the default text, nothing else
// has focus, and the user does not prefer reduced motion. It stops when the
// input changes from outside (an example chip, for instance). A key press or
// a pointer press in the field completes the example at once and hands the
// field to the user.
export const useQuickCalcDemo = (
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) => {
  useEffect(() => {
    if (demoPlayed) return

    const el = textareaRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const { input, setInput } = useSandboxStore.getState()
    if (input !== DEFAULT_SANDBOX_INPUT) return
    const target = DEMO_CALC

    const steps = buildDemoSteps(input, target)
    let lastWritten = input
    let index = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false

    const stop = () => {
      stopped = true
      clearTimeout(timer)
      el.removeEventListener('keydown', finish)
      el.removeEventListener('pointerdown', finish)
    }

    // The user takes over: show the whole example, then let the key or click
    // act on it normally.
    function finish() {
      if (stopped) return
      stop()
      if (useSandboxStore.getState().input === lastWritten) setInput(target)
    }

    const tick = () => {
      if (stopped) return
      // Something else changed the input (an example chip): give up quietly.
      if (useSandboxStore.getState().input !== lastWritten) {
        stop()
        return
      }
      const step = steps[index++]
      if (!step) {
        stop()
        return
      }
      timer = setTimeout(() => {
        if (stopped) return
        if (useSandboxStore.getState().input !== lastWritten) {
          stop()
          return
        }
        if (index === 1) {
          if (demoPlayed) {
            stop()
            return
          }
          demoPlayed = true
          // Focus only if the user has not moved focus elsewhere meanwhile.
          const active = document.activeElement
          if (active && active !== el && active !== document.body) {
            stop()
            return
          }
          el.focus()
        }
        lastWritten = step.text
        setInput(step.text)
        tick()
      }, step.delayMs)
    }

    el.addEventListener('keydown', finish)
    el.addEventListener('pointerdown', finish)
    tick()
    return stop
  }, [textareaRef])
}
