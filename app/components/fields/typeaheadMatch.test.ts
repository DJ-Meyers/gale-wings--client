import { describe, expect, it } from 'vitest'

import {
  itemAliases,
  moveAliases,
  speciesAliases,
} from '@dj-meyers/gale-wings/aliases'

import { filterOptions, normalizeAliases } from './typeaheadMatch'

const species = [
  'Basculegion',
  'Basculegion-F',
  'Incineroar',
  'Indeedee',
  'Indeedee-F',
  'Sirfetch’d',
]

describe('filterOptions', () => {
  const aliases = normalizeAliases(speciesAliases)

  it('matches a species alias: indd finds both Indeedee forms', () => {
    expect(filterOptions(species, 'indd', aliases)).toEqual([
      'Indeedee',
      'Indeedee-F',
    ])
  })

  it('matches only the form the alias names: bascf', () => {
    expect(filterOptions(species, 'bascf', aliases)).toEqual(['Basculegion-F'])
  })

  it('still matches on the name, with punctuation ignored', () => {
    expect(filterOptions(species, 'sirfetchd', aliases)).toEqual(['Sirfetch’d'])
    expect(filterOptions(species, 'inc', aliases)).toEqual(['Incineroar'])
  })

  it('puts an exact alias match first', () => {
    // 'basc' is Basculegion's alias and also part of Basculegion-F's 'bascf'.
    expect(filterOptions(['Basculegion-F', 'Basculegion'], 'basc', aliases)).toEqual(
      ['Basculegion', 'Basculegion-F'],
    )
  })

  it('matches move and item aliases', () => {
    expect(
      filterOptions(
        ['Body Press', 'Breaking Swipe', 'Brave Bird'],
        'bs',
        normalizeAliases(moveAliases),
      ),
    ).toEqual(['Breaking Swipe'])
    expect(
      filterOptions(
        ['Weakness Policy', 'Wide Lens'],
        'wp',
        normalizeAliases(itemAliases),
      ),
    ).toEqual(['Weakness Policy'])
  })

  it('returns every option for an empty query', () => {
    expect(filterOptions(species, '', aliases)).toEqual(species)
  })
})
