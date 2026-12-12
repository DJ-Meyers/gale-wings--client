// Matching for the Typeahead fields, kept free of React so it can be tested.

// Normalize a query, an option label, or an alias for matching: strip
// diacritics, lowercase, and drop everything that is not a letter or a digit.
// Champions names carry punctuation that users rarely type exactly —
// "Farfetch’d" (U+2019) vs "Farfetch'd" vs "farfetchd", "Mr. Rime",
// "Kommo-o", "Flabébé" — so every side goes through it before the substring
// test. Same idea as @smogon/calc's toID. (The first step is the built-in
// String#normalize, NFD form.)
export const normalizeQuery = (s: string): string =>
  s
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]/g, '')

export type NormalizedAliases = ReadonlyMap<string, readonly string[]>

// Option → normalized aliases, from a map such as speciesAliases.
export const normalizeAliases = (
  aliases: Readonly<Partial<Record<string, readonly string[]>>> | undefined,
): NormalizedAliases => {
  const map = new Map<string, string[]>()
  for (const [option, names] of Object.entries(aliases ?? {})) {
    if (names) map.set(option, names.map(normalizeQuery))
  }
  return map
}

// The options that match the query on their label or on any alias. Exact
// matches (label or alias equal to the query: 'bs' → Breaking Swipe) come
// first; the others keep their order. An empty query returns every option.
export const filterOptions = (
  options: readonly string[],
  query: string,
  aliases: NormalizedAliases = new Map(),
  getLabel: (option: string) => string = (option) => option,
): readonly string[] => {
  const q = normalizeQuery(query)
  if (!q) return options
  const exact: string[] = []
  const partial: string[] = []
  for (const option of options) {
    const names = [normalizeQuery(getLabel(option)), ...(aliases.get(option) ?? [])]
    if (names.includes(q)) exact.push(option)
    else if (names.some((name) => name.includes(q))) partial.push(option)
  }
  return [...exact, ...partial]
}
