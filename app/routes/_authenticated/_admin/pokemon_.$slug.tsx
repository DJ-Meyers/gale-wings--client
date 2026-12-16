import { useStore } from '@tanstack/react-form'
import {
  createFileRoute,
  useBlocker,
  useNavigate,
} from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'

import {
  PokemonEditorForm,
  usePokemonEditorForm,
  type PokemonEditorFormValues,
} from '~/components/pokemon-editor/PokemonEditorForm'
import { PokemonEditorHeader } from '~/components/pokemon-editor/PokemonEditorHeader'
import { ConfirmDialog } from '~/components/ui/ConfirmDialog'
import { UnsavedChangesDialog } from '~/components/ui/UnsavedChangesDialog'
import {
  useDeletePokemon,
  useGetPokemonBySlug,
  useUpdatePokemon,
} from '~/hooks/api/pokemon'
import { useDelayedFlag } from '~/hooks/useDelayedFlag'
import { useSuppressUnsavedWarning } from '~/hooks/useSuppressUnsavedWarning'
import { useTimedFlag } from '~/hooks/useTimedFlag'

type LoadedPokemon = NonNullable<
  ReturnType<typeof useGetPokemonBySlug>['pokemon']
>

const toFormValues = (row: LoadedPokemon): PokemonEditorFormValues => ({
  name: row.name,
  notes: row.notes,
  pokemon: {
    species: row.species,
    nature: row.nature || 'Serious',
    ability: row.ability ?? '',
    item: row.item || undefined,
    statPoints: row.statPoints,
    moves: row.moves ?? [],
  },
})

const PokemonEditorPage = () => {
  const { slug } = Route.useParams()
  const { pokemon: serverPokemon, isPokemonPending, pokemonError } =
    useGetPokemonBySlug(slug)

  if (isPokemonPending) {
    return <p className="text-text-dim text-sm">Loading…</p>
  }
  if (pokemonError) {
    return (
      <p className="text-sm text-red-500">
        Failed to load Pokémon: {pokemonError.message}
      </p>
    )
  }
  if (!serverPokemon) {
    return <p className="text-text-dim text-sm">Pokémon not found.</p>
  }

  return <PokemonEditorView slug={slug} serverPokemon={serverPokemon} />
}

interface PokemonEditorViewProps {
  slug: string
  serverPokemon: LoadedPokemon
}

const PokemonEditorView = ({ slug, serverPokemon }: PokemonEditorViewProps) => {
  const navigate = useNavigate()
  const { updatePokemon, isUpdatePokemonPending, updatePokemonError } =
    useUpdatePokemon()
  const { deletePokemon, isDeletePokemonPending } = useDeletePokemon()
  const { suppressed } = useSuppressUnsavedWarning()
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  // True while our own navigation is in flight (to the new slug after a
  // rename, or back to the list after a delete), so the unsaved-changes
  // blocker doesn't fire on it. After a save the form stays dirty until the
  // refetched baseline resets it, so without this the rename redirect is
  // blocked and the page strands on the old slug's "not found".
  const navigatingRef = useRef(false)

  const showSaving = useDelayedFlag(isUpdatePokemonPending, 200)
  const [justSaved, markSaved] = useTimedFlag(1600)

  const baseline = useMemo(() => toFormValues(serverPokemon), [serverPokemon])

  const form = usePokemonEditorForm({
    defaultValues: baseline,
    onSubmit: ({ name, notes, pokemon }) => {
      const moves = pokemon.moves.filter(Boolean) as string[]
      updatePokemon(
        {
          id: serverPokemon.id,
          name,
          notes,
          species: pokemon.species,
          nature: pokemon.nature,
          ability: pokemon.ability,
          item: pokemon.item ?? '',
          moves,
          statPoints: pokemon.statPoints,
        },
        {
          onSuccess: (updated) => {
            markSaved()
            if (updated && updated.slug !== slug) {
              navigatingRef.current = true
              void navigate({
                to: '/pokemon/$slug',
                params: { slug: updated.slug },
                replace: true,
              }).finally(() => {
                navigatingRef.current = false
              })
            }
          },
        },
      )
    },
  })

  // Re-sync the form when a new server payload arrives (after save, after slug
  // navigation, after a refetch).
  useEffect(() => {
    form.reset(baseline)
  }, [baseline, form])

  // useBlocker + beforeunload guard on isDirty (warn about any unsaved change);
  // the Save button gates on isDirty AND canSubmit (passes schema validation;
  // canSubmit alone is true on a pristine form).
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
  const showUnsaved = status === 'blocked'
  const showDone = justSaved && !isDirty

  const handleConfirmDelete = () => {
    navigatingRef.current = true
    deletePokemon(
      { id: serverPokemon.id },
      {
        onSuccess: () => {
          setIsConfirmingDelete(false)
          void navigate({ to: '/pokemon' })
        },
        onError: () => {
          navigatingRef.current = false
        },
      },
    )
  }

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
            error={updatePokemonError?.message}
            name={name}
            saveDisabled={!isDirty || !canSubmit || isUpdatePokemonPending}
            showDone={showDone}
            showSaving={showSaving}
            species={species}
            onDelete={() => setIsConfirmingDelete(true)}
            onSave={() => form.handleSubmit()}
          />
        )}
      </form.Subscribe>
      {/* The header spans the page; the panel keeps a readable width. */}
      <div className="max-w-2xl">
        <PokemonEditorForm form={form} />
      </div>
      <ConfirmDialog
        destructive
        confirmLabel={isDeletePokemonPending ? 'Deleting…' : 'Delete Pokémon'}
        description={`Delete "${serverPokemon.name || serverPokemon.species}"? Its saved calcs will be deleted too.`}
        open={isConfirmingDelete}
        title="Delete Pokémon"
        onCancel={() => setIsConfirmingDelete(false)}
        onConfirm={handleConfirmDelete}
      />
      <UnsavedChangesDialog
        open={showUnsaved}
        onDiscard={() => proceed?.()}
        onStay={() => reset?.()}
      />
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/_admin/pokemon_/$slug')({
  component: PokemonEditorPage,
})
