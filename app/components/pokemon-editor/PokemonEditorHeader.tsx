import { Link } from '@tanstack/react-router'

import { CheckIcon, ChevronUpIcon, SaveIcon, TrashIcon } from '~/components/icons'
import { Button } from '~/components/ui/Button'
import type { ChampionsPokemon } from '~/types'

interface PokemonEditorHeaderProps {
  species: ChampionsPokemon['species']
  // The pokemon's own name, or '' when it has none (the species stands in).
  name: string
  onSave: () => void
  // Omitted on /pokemon/new: a draft has nothing to delete.
  onDelete?: () => void
  saveDisabled: boolean
  // Pending long enough to show "Saving…" (see useDelayedFlag).
  showSaving: boolean
  // The brief "Done" flash after a save (see useTimedFlag).
  showDone: boolean
  error?: string
}

// Same chrome as the team detail page: back link on the left, Save (primary)
// and Delete (danger) on the right (icon-only below md). A draft (no species
// yet) shows "New Pokémon" as its title.
export const PokemonEditorHeader = ({
  species,
  name,
  onSave,
  onDelete,
  saveDisabled,
  showSaving,
  showDone,
  error,
}: PokemonEditorHeaderProps) => {
  const saveLabel = showSaving ? 'Saving…' : showDone ? 'Done' : 'Save'

  return (
    <div className="mb-4">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link
          className="text-primary hover:text-primary-hover inline-flex items-center gap-1 text-sm"
          to="/pokemon"
        >
          <ChevronUpIcon className="h-3.5 w-3.5 -rotate-90" />
          Back to Pokémon
        </Link>
        <div className="flex shrink-0 gap-2">
          <Button
            aria-label={showDone ? 'Saved' : 'Save'}
            className={showDone ? 'done-pop !opacity-100' : ''}
            disabled={saveDisabled}
            icon={showDone ? CheckIcon : SaveIcon}
            title={saveLabel}
            type="button"
            variant="primary"
            onClick={onSave}
          >
            <span className="hidden md:inline">{saveLabel}</span>
          </Button>
          {onDelete && (
            <Button
              aria-label="Delete Pokémon"
              icon={TrashIcon}
              title="Delete Pokémon"
              type="button"
              variant="danger"
              onClick={onDelete}
            >
              <span className="hidden md:inline">Delete Pokémon</span>
            </Button>
          )}
        </div>
      </div>
      <h1 className="truncate text-2xl font-bold">
        {name || species || 'New Pokémon'}
      </h1>
      {name && species && (
        <p className="text-text-dim truncate text-xs">{species}</p>
      )}
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  )
}
