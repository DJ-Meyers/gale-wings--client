import type { CSSProperties } from 'react'

import { PokemonInfoStatPointInputs } from '~/components/calculator/PokemonInfoSection/PokemonInfoStatPointInputs'
import { AbilitySelectField } from '~/components/fields/AbilitySelectField'
import { ItemSelectField } from '~/components/fields/ItemSelectField'
import { MoveSelectField } from '~/components/fields/MoveSelectField'
import { NatureSelectField } from '~/components/fields/NatureSelectField'
import { PokemonSelectField } from '~/components/fields/PokemonSelectField'
import { SwapIcon } from '~/components/icons'
import { PokemonWithItemIcon } from '~/components/icons/PokemonWithItemIcon'
import { CalcPokemonStatsProvider } from '~/context/CalcPokemonStatsContext'
import { useSpeciesAbilities } from '~/hooks/api/data'
import { useLearnableMoves } from '~/hooks/useLearnableMoves'
import { useSandboxStore } from '~/sandbox/store'
import type { ChampionsPokemon } from '~/types'

type Side = 'attacker' | 'defender'

const LABELS: Record<Side, string> = {
  attacker: 'Attacker',
  defender: 'Defender',
}

export const SandboxPokemonPanel = ({ side }: { side: Side }) => {
  const isAttacker = side === 'attacker'
  const pokemon = useSandboxStore((s) => (isAttacker ? s.attacker : s.defender))
  const setPokemon = useSandboxStore((s) =>
    isAttacker ? s.setAttacker : s.setDefender,
  )
  const move = useSandboxStore((s) =>
    isAttacker ? s.attackerCalcParameters.move : s.defenderCalcParameters.move,
  )
  const setParams = useSandboxStore((s) =>
    isAttacker ? s.setAttackerParams : s.setDefenderParams,
  )
  const boosts = useSandboxStore((s) =>
    isAttacker
      ? s.attackerCalcParameters.boosts
      : s.defenderCalcParameters.boosts,
  )
  const setBoost = useSandboxStore((s) =>
    isAttacker ? s.setAttackerBoost : s.setDefenderBoost,
  )
  const swapAttackerDefender = useSandboxStore((s) => s.swapAttackerDefender)
  const { speciesAbilities } = useSpeciesAbilities(pokemon.species)
  const { learnableMoves } = useLearnableMoves(pokemon.species)

  const { species, nature, ability, item } = pokemon

  const onSpeciesChange = (s: string) => {
    setPokemon({
      species: s as ChampionsPokemon['species'],
      ability: '' as ChampionsPokemon['ability'],
      item: undefined,
      moves: [] as unknown as ChampionsPokemon['moves'],
      statPoints: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    })
    setParams({ move: '' as never })
  }
  const onNatureChange = (n: string) =>
    setPokemon({ nature: n as ChampionsPokemon['nature'] })
  const onAbilityChange = (a: string) =>
    setPokemon({ ability: a as ChampionsPokemon['ability'] })
  const onItemChange = (i: string) =>
    setPokemon({ item: (i || undefined) as ChampionsPokemon['item'] })

  const moveOverride = {
    value: move ?? '',
    onChange: (m: string) => setParams({ move: m }),
    options: learnableMoves ?? [],
  }

  return (
    // No overflow-hidden: the Typeahead lists (Move, Item, …) open below
    // their field and must be free to extend past the panel's bottom edge.
    <section
      aria-labelledby={`panel-heading-${side}`}
      className="border-border rounded-lg border bg-gradient-to-b from-[color-mix(in_srgb,var(--color-white)_4%,var(--color-surface))] to-surface shadow-md"
      style={
        {
          '--field-accent': isAttacker
            ? 'var(--color-attacker)'
            : 'var(--color-defender)',
        } as CSSProperties
      }
    >
      <div className="border-border mb-3 flex items-center gap-2 border-b px-4 py-2">
        <span className="h-2 w-2 rounded-full bg-[var(--field-accent)]" />
        <h2
          id={`panel-heading-${side}`}
          className="text-text-heading text-xs font-bold tracking-wider uppercase"
        >
          {LABELS[side]}
        </h2>
        <button
          type="button"
          title="Swap attacker and defender"
          aria-label="Swap attacker and defender"
          onClick={swapAttackerDefender}
          className="group ml-auto cursor-pointer border-none bg-transparent p-0 leading-none"
        >
          <SwapIcon />
        </button>
      </div>
      <div className="px-4 pb-4">
        {/* panel body */}
      <CalcPokemonStatsProvider
        value={{
          pokemon,
          speciesAbilities: speciesAbilities ?? [],
          compact: true,
          collapsibleMoves: true,
          name: '',
          notes: '',
          moveOverride,
          onSpeciesChange,
          onNatureChange,
          onAbilityChange,
          onItemChange,
          boosts,
          onBoostChange: setBoost,
          onStatPointChange: (stat, value) =>
            setPokemon({
              statPoints: { ...pokemon.statPoints, [stat]: value },
            }),
          onMoveChange: (slot, nextMove) => {
            const moves = [...pokemon.moves] as string[]
            moves[slot] = nextMove
            setPokemon({
              moves: moves.filter(Boolean) as ChampionsPokemon['moves'],
            })
          },
        }}
      >
        {/* The species input aligns with the bottom of the 40px sprite, and
            its bottom margin moves to this row, so the gap to the next row
            starts below the sprite. No item badge: the Item field's icon
            shows the item. */}
        <div className="mb-3 flex items-end gap-2">
          <PokemonWithItemIcon species={species} />
          <div className="min-w-0 flex-1">
            <PokemonSelectField
              compact
              className="!mb-0"
              value={species}
              onChange={onSpeciesChange}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
          <NatureSelectField
            compact
            value={nature}
            onChange={onNatureChange}
          />
          <AbilitySelectField
            allowNone
            compact
            speciesAbilities={speciesAbilities ?? []}
            value={ability}
            onChange={onAbilityChange}
          />
          <ItemSelectField
            compact
            value={item ?? ''}
            onChange={onItemChange}
          />
          {/* Learnable moves first, then every other move: the calc guides
              but does not limit (a move from Mimic, Metronome, …). */}
          <MoveSelectField
            compact
            learnableMoves={moveOverride.options}
            value={moveOverride.value}
            onChange={moveOverride.onChange}
          />
        </div>
        <PokemonInfoStatPointInputs />
      </CalcPokemonStatsProvider>
      </div>
    </section>
  )
}

