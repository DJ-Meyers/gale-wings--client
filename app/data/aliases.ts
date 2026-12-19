import {
  fieldConditionAliases,
  itemAliases,
  moveAliases,
  speciesAliases,
  toID,
} from '@dj-meyers/gale-wings/aliases'

import { ALL_MEGA_SHORTHANDS } from '~/data/megaShorthands'

export type AliasCategory = 'Move' | 'Item' | 'Species' | 'Mega' | 'Condition'

export interface AliasEntry {
  category: AliasCategory
  canonical: string
  aliases: readonly string[]
}

const SOURCES: ReadonlyArray<
  readonly [AliasCategory, Record<string, readonly string[]>]
> = [
  ['Move', moveAliases],
  ['Item', itemAliases],
  ['Species', speciesAliases],
  ['Condition', fieldConditionAliases],
]

// Flattened canonical → aliases across the data modules, tagged with the
// category they came from, plus the Mega shorthands that the parser builds
// from the species aliases. Built once at module load; the data is static.
export const ALL_ALIASES: readonly AliasEntry[] = [
  ...SOURCES.flatMap(([category, data]) =>
    Object.entries(data).map(([canonical, aliases]) => ({
      category,
      canonical,
      aliases,
    })),
  ),
  ...ALL_MEGA_SHORTHANDS.map(({ mega, forms }) => ({
    category: 'Mega' as const,
    canonical: mega,
    aliases: forms,
  })),
]

// Relevance buckets (lower is better): exact id match, then prefix, then any
// substring. Within a bucket entries stay alphabetical by canonical name.
const rank = (entry: AliasEntry, id: string): number => {
  const ids = [toID(entry.canonical), ...entry.aliases.map(toID)]
  if (ids.some((value) => value === id)) return 0
  if (ids.some((value) => value.startsWith(id))) return 1
  return 2
}

/**
 * Substring search over every alias entry. The query is normalised with the
 * same `toID` the alias system uses to resolve input (case/space/dash
 * insensitive), then matched as a substring of the canonical name *or* any
 * alias.
 *
 * This is intentionally looser than the CLI's exact-equality lookup: searching
 * `"Jet"` surfaces both an entry aliased `"Jet"` (e.g. a hypothetical "Jet
 * Punch") and `"Aqua Jet"`, whose canonical name merely contains "Jet" — the
 * latter carrying its own aliases like `"AJ"`.
 *
 * Returns [] for an empty/whitespace query. Results are sorted by relevance.
 */
export const searchAliases = (query: string): AliasEntry[] => {
  const id = toID(query)
  if (!id) return []

  return ALL_ALIASES.filter(
    ({ canonical, aliases }) =>
      toID(canonical).includes(id) ||
      aliases.some((alias) => toID(alias).includes(id)),
  ).sort((a, b) => {
    const byRank = rank(a, id) - rank(b, id)
    return byRank !== 0 ? byRank : a.canonical.localeCompare(b.canonical)
  })
}
