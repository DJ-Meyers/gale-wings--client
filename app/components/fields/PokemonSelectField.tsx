import { speciesAliases } from '@dj-meyers/gale-wings/aliases'

import { Typeahead } from '~/components/fields/Typeahead'
import { useListChampionsSpecies } from '~/hooks/api/data'

interface Properties {
  value: string
  onChange: (species: string) => void
  compact?: boolean
  hideLabel?: boolean
  className?: string
}

export const PokemonSelectField = ({
  value,
  onChange,
  compact,
  hideLabel,
  className,
}: Properties) => {
  const { species } = useListChampionsSpecies()
  return (
    <Typeahead
      aliases={speciesAliases}
      className={className}
      compact={compact}
      hideLabel={hideLabel}
      label="Pokemon"
      options={species ?? []}
      placeholder="Search Pokemon..."
      value={value}
      onChange={onChange}
    />
  )
}
