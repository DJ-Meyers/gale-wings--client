import { toID } from '@dj-meyers/gale-wings/aliases'
import { describe, expect, it } from 'vitest'

import { ALL_MEGA_SHORTHANDS } from './megaShorthands'

// Compared as toID values: the parser ignores case, spaces, and dashes.
const formsOf = (mega: string): string[] =>
  (ALL_MEGA_SHORTHANDS.find((entry) => entry.mega === mega)?.forms ?? []).map(
    toID,
  )
const ids = (forms: string[]): string[] => forms.map(toID)

// Each expectation matches a case in the API parser tests
// (api/packages/server/src/parser/parser.test.ts, "mega form recognition").
describe('megaShorthands', () => {
  it('lists the prefix and suffix forms of a single Mega', () => {
    expect(formsOf('Drampa-Mega')).toEqual(
      expect.arrayContaining(ids(['MDrampa', 'Mega Drampa', 'Drampa Mega', 'DrampaM'])),
    )
  })

  it('lists all four forms for each species alias', () => {
    expect(formsOf('Froslass-Mega')).toEqual(
      expect.arrayContaining(
        ids(['MFros', 'Mega Fros', 'Fros Mega', 'FrosM', 'LassM', 'Mega Lass']),
      ),
    )
  })

  it('puts the X/Y marker on both ends and uses the species aliases', () => {
    expect(formsOf('Charizard-Mega-X')).toEqual(
      expect.arrayContaining(ids(['MZardX', 'ZardX', 'XZard', 'Charizard X'])),
    )
  })

  it('gives the un-marked forms to the Y Mega only', () => {
    expect(formsOf('Charizard-Mega-Y')).toEqual(
      expect.arrayContaining(ids(['Mega Charizard', 'MZard', 'MChar'])),
    )
    expect(formsOf('Charizard-Mega-X')).not.toContain(toID('Mega Charizard'))
  })

  it('keeps the un-marked forms on the plain Mega next to a Z Mega', () => {
    expect(formsOf('Lucario-Mega')).toContain(toID('MLucario'))
    expect(formsOf('Lucario-Mega-Z')).toEqual(
      expect.arrayContaining(ids(['LucarioZ', 'ZLucario', 'MLucarioZ'])),
    )
    expect(formsOf('Lucario-Mega-Z')).not.toContain(toID('MLucario'))
  })

  it('leaves out a form that is already a species alias', () => {
    expect(formsOf('Glimmora-Mega')).not.toContain('glimm')
    expect(formsOf('Glimmora-Mega')).toContain(toID('Glimm Mega'))
  })
})
