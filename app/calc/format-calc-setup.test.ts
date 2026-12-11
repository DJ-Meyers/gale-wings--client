import { describe, expect, it } from 'vitest'

import { statPointToEv } from '@dj-meyers/gale-wings/calc'

import {
  formatKoChance,
  evToStatPoint,
  formatCalcCopyText,
  formatCalcSetup,
} from './format-calc-setup'

describe('evToStatPoint', () => {
  it('inverts statPointToEv for every legal stat-point value', () => {
    for (let sp = 0; sp <= 32; sp++) {
      expect(evToStatPoint(statPointToEv(sp))).toBe(sp)
    }
  })
})

describe('formatCalcSetup', () => {
  it('drops the damage section and maps EVs to stat points', () => {
    expect(
      formatCalcSetup(
        '+2 76+ Atk Dondozo Earthquake vs. 252 HP / 0 Def Kingambit in Grassy Terrain: 56-68 (27 - 32.8%) -- 72% chance to 4HKO after Grassy Terrain recovery',
      ),
    ).toBe(
      '+2 10+ Atk Dondozo Earthquake vs. 32 HP / 0 Def Kingambit in Grassy Terrain',
    )
  })

  it('keeps items and side conditions', () => {
    expect(
      formatCalcSetup(
        "252+ Atk Black Glasses Kingambit Sucker Punch vs. 0 HP / 0 Def Froslass-Mega with an ally's Aurora Veil: 145-172 (100 - 118.6%) -- guaranteed OHKO",
      ),
    ).toBe(
      "32+ Atk Black Glasses Kingambit Sucker Punch vs. 0 HP / 0 Def Froslass-Mega with an ally's Aurora Veil",
    )
  })

  it('keeps a negative boost and a minus-nature mark', () => {
    expect(
      formatCalcSetup(
        '-1 252+ Atk Maushold Population Bomb (10 hits) vs. 84 HP / 108- Def Incineroar: 50-60 (25 - 30%) -- possible 4HKO',
      ),
    ).toBe(
      '-1 32+ Atk Maushold Population Bomb (10 hits) vs. 11 HP / 14- Def Incineroar',
    )
  })

  it('returns the text unchanged except for EVs when there is no damage section', () => {
    expect(formatCalcSetup('252 SpA Pokemon Move vs. 4 HP / 0 SpD Other')).toBe(
      '32 SpA Pokemon Move vs. 1 HP / 0 SpD Other',
    )
  })
})

describe('formatKoChance', () => {
  it('keeps the calc text when there is one', () => {
    expect(formatKoChance('guaranteed 2HKO', 120)).toBe('guaranteed 2HKO')
  })

  it('falls back when the move cannot KO within 9 hits', () => {
    expect(formatKoChance('', 12)).toBe('Potential 10HKO or worse')
  })

  it('falls back for an immune hit', () => {
    expect(formatKoChance('', 0)).toBe('No damage')
  })
})

describe('formatCalcCopyText', () => {
  it('builds the full Showdown-style line with our rounding', () => {
    expect(
      formatCalcCopyText(
        '+2 10+ Atk Dondozo Earthquake vs. 32 HP / 0 Def Kingambit in Grassy Terrain',
        [56, 68],
        207,
        '72% chance to 4HKO after Grassy Terrain recovery',
      ),
    ).toBe(
      '+2 10+ Atk Dondozo Earthquake vs. 32 HP / 0 Def Kingambit in Grassy Terrain: 56-68 (27.1 - 32.9%) -- 72% chance to 4HKO after Grassy Terrain recovery',
    )
  })

  it('leaves out the KO part when there is no KO chance', () => {
    expect(formatCalcCopyText('A vs. B', [0, 0], 100, '')).toBe(
      'A vs. B: 0-0 (0.0 - 0.0%)',
    )
  })
})
