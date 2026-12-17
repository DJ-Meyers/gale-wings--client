import { moveAliases } from '@dj-meyers/gale-wings/aliases'

import { useMemo } from 'react'

import { moveFieldIcon } from '~/components/fields/FieldIcons'
import { Typeahead } from '~/components/fields/Typeahead'
import { useListMoves } from '~/hooks/api/data'

interface Properties {
  value: string
  onChange: (move: string) => void
  className?: string
  label?: string
  // A strict list: only these moves (the teambuilder, where legality matters).
  options?: string[]
  // Guidance, not a limit (the calc): the species' learnable moves first,
  // then a divider, then every other Champions move. Ignored when `options`
  // is set.
  learnableMoves?: string[]
  disabled?: boolean
  compact?: boolean
}

export const MoveSelectField = ({
  value,
  onChange,
  className,
  label,
  options,
  learnableMoves,
  disabled,
  compact,
}: Properties) => {
  const { moves } = useListMoves()
  const otherMoves = useMemo(() => {
    if (!learnableMoves) return undefined
    const learnable = new Set(learnableMoves)
    return (moves ?? []).filter((m) => !learnable.has(m))
  }, [moves, learnableMoves])

  const guided = !options && learnableMoves !== undefined
  return (
    <Typeahead
      aliases={moveAliases}
      className={className}
      compact={compact}
      disabled={disabled}
      icon={moveFieldIcon(value)}
      label={label ?? 'Move'}
      leadingOptions={guided ? learnableMoves : undefined}
      options={options ?? (guided ? otherMoves : moves) ?? []}
      value={value}
      onChange={onChange}
    />
  )
}
