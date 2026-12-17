import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { PlusIcon } from '~/components/icons'
import { PokemonWithItemIcon } from '~/components/icons/PokemonWithItemIcon'
import { useListLibrary } from '~/hooks/api/pokemon'
import { useDebouncedValue } from '~/hooks/useDebouncedValue'
import { SelectField } from '~/components/fields/SelectField'
import { TextField } from '~/components/fields/TextField'
import { Button } from '~/components/ui/Button'

type SortBy = 'recent' | 'name' | 'species'

const SEARCH_DEBOUNCE_MS = 200

const PokemonLibraryPage = () => {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('recent')
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS)
  const { library, isLibraryPending, libraryError } = useListLibrary({
    search: debouncedSearch || undefined,
    sortBy,
  })
  const navigate = useNavigate()

  return (
    <div>
      {/* Create opens an empty editor on /pokemon/new; the species is picked
          there, and Save creates the pokemon. */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Pokémon</h1>
        <Button
          icon={PlusIcon}
          type="button"
          onClick={() => void navigate({ to: '/pokemon/new' })}
        >
          Create
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            aria-label="Search library"
            placeholder="Search by name, species, item, or ability…"
            type="search"
            value={search}
            onChange={setSearch}
          />
        </div>
        <label className="text-text-dim flex items-center gap-2 text-xs">
          Sort
          <SelectField
            value={sortBy}
            onChange={(v) => setSortBy(v as SortBy)}
          >
            <option value="recent">Recent</option>
            <option value="name">Name</option>
            <option value="species">Species</option>
          </SelectField>
        </label>
      </div>

      {isLibraryPending ? (
        <p className="text-text-dim text-sm">Loading…</p>
      ) : libraryError ? (
        <p className="text-sm text-red-500">
          Failed to load library: {libraryError.message}
        </p>
      ) : !library || library.length === 0 ? (
        <p className="text-text-dim text-sm">
          {debouncedSearch
            ? `No templates match "${debouncedSearch}".`
            : 'No library templates yet. Save a Pokémon from a team, or create one above.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {library.map((p) => {
            const moves = (p.moves ?? []).filter(Boolean)
            const details = [p.item, p.ability].filter(Boolean).join(' · ')
            return (
              <li key={p.id}>
                <Link
                  className="border-border bg-surface hover:bg-detail-bg flex items-center gap-3 rounded-lg border px-3 py-2 shadow-sm transition-colors"
                  params={{ slug: p.slug }}
                  to="/pokemon/$slug"
                >
                  <PokemonWithItemIcon
                    item={p.item || undefined}
                    species={p.species}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-text-heading truncate text-sm font-medium">
                      {p.name || p.species}
                      {p.name && (
                        <span className="text-text-dim ml-2 text-xs font-normal">
                          {p.species}
                        </span>
                      )}
                    </p>
                    {details && (
                      <p className="text-text-dim truncate text-xs">
                        {details}
                      </p>
                    )}
                  </div>
                  {moves.length > 0 && (
                    <p className="text-text-muted hidden max-w-[45%] truncate text-xs md:block">
                      {moves.join(' / ')}
                    </p>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/_admin/pokemon/')({
  component: PokemonLibraryPage,
})
