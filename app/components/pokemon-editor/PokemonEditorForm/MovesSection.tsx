import { useStore } from '@tanstack/react-form'

import { MoveSelectField } from '~/components/fields/MoveSelectField'
import { useLearnableMoves } from '~/hooks/useLearnableMoves'
import type { ChampionsPokemon } from '~/types'

import { SectionHeading } from './SectionHeading'
import type { PokemonEditorFormApi } from './usePokemonEditorForm'

interface MovesSectionProps {
  form: PokemonEditorFormApi
}

export const MovesSection = ({ form }: MovesSectionProps) => {
  const species = useStore(form.store, (s) => s.values.pokemon.species)
  const { learnableMoves } = useLearnableMoves(species)

  return (
    <section className="px-4 pt-3 pb-4">
      <SectionHeading>Moves</SectionHeading>
      <form.Field name="pokemon.moves">
        {(field) => (
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((slot) => (
              <MoveSelectField
                key={slot}
                compact
                label={`Move ${slot + 1}`}
                options={learnableMoves ?? []}
                value={field.state.value[slot] ?? ''}
                onChange={(m) => {
                  const moves = [...field.state.value] as string[]
                  moves[slot] = m
                  field.handleChange(
                    moves.filter(Boolean) as ChampionsPokemon['moves'],
                  )
                }}
              />
            ))}
          </div>
        )}
      </form.Field>
    </section>
  )
}
