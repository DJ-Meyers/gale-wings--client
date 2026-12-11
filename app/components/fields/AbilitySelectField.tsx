import { useMemo } from 'react'

import { Typeahead } from '~/components/fields/Typeahead'
import { useListAbilities } from '~/hooks/api/data'

interface Properties {
  value: string
  onChange: (ability: string) => void
  speciesAbilities?: string[]
  compact?: boolean
  // Offer '(none)' (an empty ability). Only for calc scenarios (the sandbox):
  // a saved Pokémon must have a real Champions ability.
  allowNone?: boolean
}

export const AbilitySelectField = ({
  value,
  onChange,
  speciesAbilities = [],
  compact,
  allowNone = false,
}: Properties) => {
  const { abilities } = useListAbilities()

  // The species' own abilities come first, then a divider, then '(none)'
  // (if allowed), then every other ability.
  const otherAbilities = useMemo(() => {
    const speciesSet = new Set(speciesAbilities)
    return (abilities ?? []).filter((a) => !speciesSet.has(a))
  }, [abilities, speciesAbilities])

  return (
    <Typeahead
      allowEmpty={allowNone}
      compact={compact}
      emptyLabel="(none)"
      label="Ability"
      leadingOptions={speciesAbilities}
      options={otherAbilities}
      placeholder="Search abilities..."
      value={value}
      onChange={onChange}
    />
  )
}
