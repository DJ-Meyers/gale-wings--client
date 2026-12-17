import { useStore } from '@tanstack/react-form'

import { AbilitySelectField } from '~/components/fields/AbilitySelectField'
import { ItemSelectField } from '~/components/fields/ItemSelectField'
import { NatureSelectField } from '~/components/fields/NatureSelectField'
import { PokemonSelectField } from '~/components/fields/PokemonSelectField'
import { PokemonWithItemIcon } from '~/components/icons/PokemonWithItemIcon'
import { useSpeciesAbilities } from '~/hooks/api/data'
import type { ChampionsPokemon } from '~/types'

import type { PokemonEditorFormApi } from './usePokemonEditorForm'

interface AttributesSectionProps {
  form: PokemonEditorFormApi
}

export const AttributesSection = ({ form }: AttributesSectionProps) => {
  const species = useStore(form.store, (s) => s.values.pokemon.species)
  const item = useStore(form.store, (s) => s.values.pokemon.item)
  const { speciesAbilities } = useSpeciesAbilities(species)

  return (
    <section className="px-4 pt-3 pb-4">
      {/* The species input aligns with the bottom of the 40px sprite, and its
          bottom margin moves to this row, so the gap to the next row starts
          below the sprite. */}
      <div className="mb-3 flex items-end gap-2">
        <PokemonWithItemIcon item={item} species={species} />
        <div className="min-w-0 flex-1">
          <form.Field name="pokemon.species">
            {(field) => (
              <PokemonSelectField
                compact
                className="!mb-0"
                value={field.state.value}
                onChange={(v) =>
                  field.handleChange(v as ChampionsPokemon['species'])
                }
              />
            )}
          </form.Field>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        <form.Field name="pokemon.nature">
          {(field) => (
            <NatureSelectField
              compact
              value={field.state.value}
              onChange={(v) =>
                field.handleChange(v as ChampionsPokemon['nature'])
              }
            />
          )}
        </form.Field>
        <form.Field name="pokemon.ability">
          {(field) => (
            <AbilitySelectField
              compact
              speciesAbilities={speciesAbilities ?? []}
              value={field.state.value}
              onChange={(v) =>
                field.handleChange(v as ChampionsPokemon['ability'])
              }
            />
          )}
        </form.Field>
        <form.Field name="pokemon.item">
          {(field) => (
            <ItemSelectField
              compact
              value={field.state.value ?? ''}
              onChange={(v) =>
                field.handleChange((v || undefined) as ChampionsPokemon['item'])
              }
            />
          )}
        </form.Field>
      </div>
    </section>
  )
}
