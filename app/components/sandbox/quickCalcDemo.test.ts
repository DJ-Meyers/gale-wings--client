import { describe, expect, it } from 'vitest'

import { DEFAULT_SANDBOX_INPUT, DEMO_CALC } from '~/sandbox/defaults'

import { buildDemoSteps, DEMO_TIMING } from './quickCalcDemo'

const noJitter = () => 0

describe('buildDemoSteps', () => {
  it('erases the old text, then types the new text one character at a time', () => {
    const steps = buildDemoSteps('ab', 'xy vs z', noJitter)
    expect(steps.map((s) => s.text)).toEqual([
      'a',
      '',
      'x',
      'xy',
      'xy ',
      'xy v',
      'xy vs',
      'xy vs ',
      'xy vs z',
    ])
  })

  it('waits the start delay first, then erases fast', () => {
    const steps = buildDemoSteps('abc', 'x', noJitter)
    expect(steps[0].delayMs).toBe(DEMO_TIMING.startDelayMs)
    expect(steps[1].delayMs).toBe(DEMO_TIMING.eraseMs)
  })

  it('pauses after the erase, before the first typed character', () => {
    const steps = buildDemoSteps('a', 'xy', noJitter)
    expect(steps[1]).toEqual({ text: 'x', delayMs: DEMO_TIMING.pauseAfterEraseMs })
  })

  it('keeps the typing delay inside min..min+jitter', () => {
    const delays = buildDemoSteps('', 'abcdef', () => 0.999)
      .slice(1)
      .map((s) => s.delayMs)
    for (const d of delays) {
      expect(d).toBeGreaterThanOrEqual(DEMO_TIMING.typeMinMs)
      expect(d).toBeLessThanOrEqual(DEMO_TIMING.typeMinMs + DEMO_TIMING.typeJitterMs)
    }
  })

  it('uses the start delay when there is nothing to erase', () => {
    expect(buildDemoSteps('', 'x', noJitter)[0]).toEqual({
      text: 'x',
      delayMs: DEMO_TIMING.startDelayMs,
    })
  })
})

describe('DEMO_CALC', () => {
  it('differs from the default input, so the demo changes the calc', () => {
    expect(DEMO_CALC).not.toBe(DEFAULT_SANDBOX_INPUT)
  })

  it('types the whole calc with no pause longer than a keystroke', () => {
    const steps = buildDemoSteps(DEFAULT_SANDBOX_INPUT, DEMO_CALC, () => 0.999)
    const typing = steps.slice(DEFAULT_SANDBOX_INPUT.length + 1)
    for (const s of typing) {
      expect(s.delayMs).toBeLessThanOrEqual(
        DEMO_TIMING.typeMinMs + DEMO_TIMING.typeJitterMs,
      )
    }
    expect(steps.at(-1)?.text).toBe(DEMO_CALC)
  })
})
