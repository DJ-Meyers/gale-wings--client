import { speciesAliases, SPECIES_ALIASES, toID } from '@dj-meyers/gale-wings/aliases'
import { currentRegulation } from '@dj-meyers/gale-wings/constants'

/**
 * Display-only mirror of the API parser's Mega shorthand rules
 * (`api/packages/server/src/parser/megas.ts`). The parser stays the source of
 * truth: the Alias Explorer shows these forms as examples, and its live parse
 * preview shows what the parser really resolves.
 *
 * The rules, for a base "Drampa" and its aliases:
 *   M-prefix     MDrampa, M-Drampa, M Drampa
 *   Mega-prefix  Mega Drampa
 *   Mega-suffix  Drampa Mega
 *   M-suffix     DrampaM, Drampa-M
 * An X/Y/Z marker goes at the end of each form ("MZardY", "Zard Mega Y").
 * With a marker, the base alone also works, with the marker at the end or at
 * the start ("ZardY", "YZard").
 *
 * Simplifications against the parser, to refine later:
 *   - Bases with two Megas and no marker (Meowstic) show only the canonical
 *     forms of each literal name.
 *   - The parser also accepts the base's patched `baseSpecies` name
 *     (Floette-Eternal for Floette-Mega). We use only the literal prefix.
 */

const MEGA_REGEX = /^(.+)-Mega(?:-([XYZ]))?$/

export interface MegaShorthands {
  mega: string
  base: string
  /** Shorthand forms that the parser reads as this Mega, in display order. */
  forms: string[]
  /** True when the un-marked forms ("Mega Charizard") default to this Mega. */
  isDefault: boolean
}

const speciesIds = new Set(
  currentRegulation.legalSpecies.map((name) => toID(name)),
)

// A form that is already a species alias or another species name keeps that
// meaning in the parser ("Glimm" stays Glimmora), so it is not a Mega
// shorthand. "Drampa Mega" is the Mega's own name, so it stays.
const isTaken = (form: string, mega: string): boolean => {
  const id = toID(form)
  if (id === toID(mega)) return false
  return SPECIES_ALIASES.has(id) || speciesIds.has(id)
}

// The parser reads the same four forms for the base name and for each of its
// aliases ("FrosM" and "LassM" are Mega Froslass).
const formsFor = (base: string, marker: string): string[] => {
  const tail = marker ? ` ${marker}` : ''
  const forms = [
    `M${base}${marker}`,
    `Mega ${base}${tail}`,
    `${base} Mega${tail}`,
    `${base}M${marker}`,
  ]
  if (marker) forms.push(`${base}${marker}`, `${marker}${base}`)
  return forms
}

const buildMegaShorthands = (): Map<string, MegaShorthands[]> => {
  const megasByBase = new Map<string, { mega: string; marker: string }[]>()
  for (const name of currentRegulation.legalSpecies) {
    const match = MEGA_REGEX.exec(name)
    if (!match) continue
    const list = megasByBase.get(match[1]) ?? []
    list.push({ mega: name, marker: match[2] ?? '' })
    megasByBase.set(match[1], list)
  }

  const result = new Map<string, MegaShorthands[]>()
  for (const [base, megas] of megasByBase) {
    const markers = megas.map((m) => m.marker).sort().join('')
    const isDualXY = markers === 'XY'
    const aliases =
      (speciesAliases as Partial<Record<string, readonly string[]>>)[base] ?? []

    const entries = megas.map(({ mega, marker }) => {
      // X/Y pairs: Y owns the un-marked forms. A Z-Mega alone owns them too.
      const isDefault =
        (isDualXY && marker === 'Y') || (megas.length === 1 && marker !== '')
      const forms = [
        ...formsFor(base, marker),
        ...aliases.flatMap((alias) => formsFor(alias, marker)),
      ]
      if (isDefault) {
        forms.push(
          ...formsFor(base, ''),
          ...aliases.flatMap((alias) => formsFor(alias, '')),
        )
      }
      const seen = new Set<string>()
      const unique = forms.filter((form) => {
        const id = toID(form)
        if (seen.has(id) || isTaken(form, mega)) return false
        seen.add(id)
        return true
      })
      return { mega, base, forms: unique, isDefault }
    })
    result.set(base, entries)
  }
  return result
}

/** Base species name → its Megas, each with the shorthand forms. */
export const MEGA_SHORTHANDS_BY_BASE: ReadonlyMap<string, MegaShorthands[]> =
  buildMegaShorthands()

/** Every Mega in the current regulation, with the shorthand forms. */
export const ALL_MEGA_SHORTHANDS: readonly MegaShorthands[] = [
  ...MEGA_SHORTHANDS_BY_BASE.values(),
].flat()
