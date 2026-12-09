import { beforeEach, describe, expect, it } from 'vitest'

import { makeDefaultSandboxState } from './defaults'
import { DEFAULT_SANDBOX_PARSE } from './seededParses'
import { useSandboxStore } from './store'

describe('DEFAULT_SANDBOX_PARSE', () => {
  beforeEach(() => useSandboxStore.setState(makeDefaultSandboxState()))

  // The default state is what the page shows before any parse; the seeded
  // parse is what replaces it on load. They must agree, or the calc visibly
  // changes on first render.
  it('applies onto the default state without changing it', () => {
    const before = makeDefaultSandboxState()
    useSandboxStore.getState().applyParseResult(DEFAULT_SANDBOX_PARSE)
    const after = useSandboxStore.getState()
    expect(after.attacker).toEqual(before.attacker)
    expect(after.defender).toEqual(before.defender)
    expect(after.attackerCalcParameters).toEqual(before.attackerCalcParameters)
    expect(after.defenderCalcParameters).toEqual(before.defenderCalcParameters)
    expect(after.attackerConditions).toEqual(before.attackerConditions)
    expect(after.defenderConditions).toEqual(before.defenderConditions)
    expect(after.fieldConditions).toEqual(before.fieldConditions)
  })
})
