import { speciesAliases } from '@dj-meyers/gale-wings/aliases'

import { SpeciesFieldIcon } from '~/components/fields/FieldIcons'
import { Typeahead } from '~/components/fields/Typeahead'
import { useListChampionsSpecies } from '~/hooks/api/data'

interface Properties {
  value: string
  onChange: (species: string) => void
  compact?: boolean
  className?: string
}

export const PokemonSelectField = ({
  value,
  onChange,
  compact,
  className,
}: Properties) => {
  const { species } = useListChampionsSpecies()
  return (
    <Typeahead
      aliases={speciesAliases}
      className={className}
      compact={compact}
      icon={<SpeciesFieldIcon />}
      label="Pokemon"
      options={species ?? []}
      value={value}
      onChange={onChange}
    />
  )
}
