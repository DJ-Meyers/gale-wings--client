import { useStore } from '@tanstack/react-form'
import {
  createFileRoute,
  useBlocker,
  useNavigate,
} from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import {
  PokemonEditorForm,
  usePokemonEditorForm,
  type PokemonEditorFormValues,
} from '~/components/pokemon-editor/PokemonEditorForm'
import { PokemonEditorHeader } from '~/components/pokemon-editor/PokemonEditorHeader'
import { UnsavedChangesDialog } from '~/components/ui/UnsavedChangesDialog'
import { useCreatePokemon, useUpdatePokemon } from '~/hooks/api/pokemon'
import { useDelayedFlag } from '~/hooks/useDelayedFlag'
import { useSuppressUnsavedWarning } from '~/hooks/useSuppressUnsavedWarning'
import type { ChampionsPokemon } from '~/types'

// An empty draft. The species starts unset: the schema rejects '', so Save
// stays disabled until a species (and an ability) is picked.
const EMPTY_VALUES: PokemonEditorFormValues = {
  name: '',
  notes: '',
  pokemon: {
    species: '' as ChampionsPokemon['species'],
    nature: 'Serious',
    ability: '',
    item: undefined,
    statPoints: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    moves: [],
  },
}

// The full editor for a pokemon that doesn't exist yet. Nothing is stored
// until Save: then pokemon.create (which takes only the species) makes the
// row, pokemon.update writes the other fields, and the page moves to the
// pokemon's own /pokemon/$slug editor.
const NewPokemonPage = () => {
  const navigate = useNavigate()
  const { createPokemon, isCreatePokemonPending, createPokemonError } =
    useCreatePokemon()
  const { updatePokemon, isUpdatePokemonPending, updatePokemonError } =
    useUpdatePokemon()
  const { suppressed } = useSuppressUnsavedWarning()
  // Set while our own redirect to the new slug runs, so the unsaved-changes
  // blocker doesn't fire on it.
  const navigatingRef = useRef(false)
  // The row from a create whose update then failed. A retry of Save only
  // updates it, so a second Save never makes a second pokemon.
  const createdRef = useRef<{ id: string; slug: string } | null>(null)

  const isSaving = isCreatePokemonPending || isUpdatePokemonPending
  const showSaving = useDelayedFlag(isSaving, 200)

  const form = usePokemonEditorForm({
    defaultValues: EMPTY_VALUES,
    onSubmit: ({ name, notes, pokemon }) => {
      const writeFields = (created: { id: string; slug: string }) => {
        updatePokemon(
          {
            id: created.id,
            name,
            notes,
            species: pokemon.species,
            nature: pokemon.nature,
            ability: pokemon.ability,
            item: pokemon.item ?? '',
            moves: pokemon.moves.filter(Boolean) as string[],
            statPoints: pokemon.statPoints,
          },
          {
            onSuccess: (updated) => {
              navigatingRef.current = true
              void navigate({
                to: '/pokemon/$slug',
                params: { slug: updated?.slug ?? created.slug },
                replace: true,
              })
            },
          },
        )
      }

      if (createdRef.current) {
        writeFields(createdRef.current)
        return
      }
      createPokemon(
        { species: pokemon.species },
        {
          onSuccess: (created) => {
            if (!created) return
            createdRef.current = { id: created.id, slug: created.slug }
            writeFields(createdRef.current)
          },
        },
      )
    },
  })

  const isDirty = useStore(form.store, (s) => s.isDirty)
  const canSubmit = useStore(form.store, (s) => s.canSubmit)

  useEffect(() => {
    if (!isDirty) return
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  const { proceed, reset, status } = useBlocker({
    shouldBlockFn: () => isDirty && !suppressed && !navigatingRef.current,
    withResolver: true,
  })

  return (
    <div>
      <form.Subscribe
        selector={(s) => ({
          name: s.values.name,
          species: s.values.pokemon.species,
        })}
      >
        {({ name, species }) => (
          <PokemonEditorHeader
            error={(createPokemonError ?? updatePokemonError)?.message}
            name={name}
            saveDisabled={!isDirty || !canSubmit || isSaving}
            showDone={false}
            showSaving={showSaving}
            species={species}
            onSave={() => form.handleSubmit()}
          />
        )}
      </form.Subscribe>
      {/* The header spans the page; the panel keeps a readable width. */}
      <div className="max-w-2xl">
        <PokemonEditorForm form={form} />
      </div>
      <UnsavedChangesDialog
        open={status === 'blocked'}
        onDiscard={() => proceed?.()}
        onStay={() => reset?.()}
      />
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/_admin/pokemon/new')({
  component: NewPokemonPage,
})
