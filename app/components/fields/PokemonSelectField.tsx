import { speciesAliases } from '@dj-meyers/gale-wings/aliases'

import { Typeahead } from '~/components/fields/Typeahead'
import { useListChampionsSpecies } from '~/hooks/api/data'

interface Properties {
  value: string
  onChange: (species: string) => void
  compact?: boolean
}

export const PokemonSelectField = ({
  value,
  onChange,
  compact,
}: Properties) => {
  const { species } = useListChampionsSpecies()
  return (
    <Typeahead
      aliases={speciesAliases}
      compact={compact}
      label="Pokemon"
      options={species ?? []}
      placeholder="Search Pokemon..."
      value={value}
      onChange={onChange}
    />
  )
}
