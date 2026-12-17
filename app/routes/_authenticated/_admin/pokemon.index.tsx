import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type SortingState,
} from '@tanstack/react-table'
import { useState } from 'react'

import { ChevronUpIcon, PlusIcon, SearchIcon } from '~/components/icons'
import { ItemIcon } from '~/components/icons/ItemIcon'
import { PokemonIcon } from '~/components/icons/PokemonIcon'
import { TextField } from '~/components/fields/TextField'
import { Button } from '~/components/ui/Button'
import { useListLibrary } from '~/hooks/api/pokemon'
import { useDebouncedValue } from '~/hooks/useDebouncedValue'
import { formatTimestamp } from '~/utils/formatTimestamp'

const SEARCH_DEBOUNCE_MS = 200

type LibraryRow = NonNullable<
  ReturnType<typeof useListLibrary>['library']
>[number]

// A stable empty list: a new `[]` on each render would rebuild the row models.
const NO_ROWS: LibraryRow[] = []

const displayName = (row: LibraryRow) => row.name || row.species

// TanStack Table (v9): sorting only. Features and columns stay at module
// scope so the table doesn't rebuild them on each render.
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text, datetime: sortFn_datetime },
})

const column = createColumnHelper<typeof features, LibraryRow>()

// Text columns sort A to Z first (case-insensitive); the dates sort newest
// first. An empty item or ability is `undefined`, so it sorts last in both
// directions.
const columns = column.columns([
  column.accessor(displayName, {
    id: 'name',
    header: 'Name',
    sortFn: 'text',
    cell: ({ row }) => {
      const pokemon = row.original
      return (
        // h-9 fits the name plus the species line, so a row is the same
        // height with or without a nickname.
        <div className="flex h-9 min-w-0 items-center gap-2">
          <PokemonIcon className="h-8 w-8 shrink-0" species={pokemon.species} />
          <div className="min-w-0">
            <Link
              className="text-text-heading block truncate font-medium"
              params={{ slug: pokemon.slug }}
              to="/pokemon/$slug"
              onClick={(event) => event.stopPropagation()}
            >
              {displayName(pokemon)}
            </Link>
            {pokemon.name && (
              <p className="text-text-dim truncate text-xs">
                {pokemon.species}
              </p>
            )}
          </div>
        </div>
      )
    },
  }),
  column.accessor((row) => row.item || undefined, {
    id: 'item',
    header: 'Item',
    sortFn: 'text',
    sortUndefined: 'last',
    cell: ({ getValue }) => {
      const item = getValue()
      return item ? (
        <span className="flex min-w-0 items-center gap-1 [&_img]:shrink-0 [&_img]:align-middle">
          <ItemIcon item={item} />
          <span className="truncate">{item}</span>
        </span>
      ) : (
        '—'
      )
    },
  }),
  column.accessor((row) => row.ability || undefined, {
    id: 'ability',
    header: 'Ability',
    sortFn: 'text',
    sortUndefined: 'last',
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  column.accessor((row) => new Date(row.createdAt), {
    id: 'createdAt',
    header: 'Created',
    sortFn: 'datetime',
    sortDescFirst: true,
    cell: ({ getValue }) => formatTimestamp(getValue()),
  }),
  column.accessor((row) => new Date(row.updatedAt), {
    id: 'updatedAt',
    header: 'Updated',
    sortFn: 'datetime',
    sortDescFirst: true,
    cell: ({ getValue }) => formatTimestamp(getValue()),
  }),
])

// Classes per column, for the heading and the cells. The dates have a fixed
// width (see table-fixed below). On narrow screens the columns hide in this
// order: Created (below lg, 1024px), Ability (below md, 800px), Item (below
// 640px). Updated and Name always show: the two fit the 360px viewport.
// This app's sm and md are 420px and 800px (app/index.css).
const COLUMN_CLASS: Record<string, { th: string; td: string }> = {
  name: { th: '', td: '' },
  item: {
    th: 'hidden min-[640px]:table-cell',
    td: 'text-text-dim hidden min-[640px]:table-cell',
  },
  ability: {
    th: 'hidden md:table-cell',
    td: 'text-text-dim hidden truncate md:table-cell',
  },
  createdAt: {
    th: 'hidden w-36 lg:table-cell',
    td: 'text-text-dim hidden text-xs whitespace-nowrap tabular-nums lg:table-cell',
  },
  updatedAt: {
    th: 'w-36',
    td: 'text-text-dim text-xs whitespace-nowrap tabular-nums',
  },
}

// The library list. The API returns the whole library (filtered by the
// search), so the table sorts on the client. Click a column heading to sort
// by it; click it again to reverse the order.
const PokemonLibraryPage = () => {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS)
  const { library, isLibraryPending, libraryError } = useListLibrary({
    search: debouncedSearch || undefined,
  })
  const navigate = useNavigate()
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'updatedAt', desc: true },
  ])

  const table = useTable({
    features,
    columns,
    data: library ?? NO_ROWS,
    getRowId: (row) => row.id,
    state: { sorting },
    onSortingChange: setSorting,
    // A heading click toggles between the two directions; it never clears
    // the sort.
    enableSortingRemoval: false,
  })
  const rows = table.getRowModel().rows

  return (
    <div>
      {/* Title, search, and Create in one row. Create opens an empty editor
          on /pokemon/new; the species is picked there, and Save creates the
          pokemon. From 640px, the row is a 3-column grid: the search is in
          the center column at half the content width, so it is centered on
          the page. Below 640px it moves to its own full-width row under the
          title and Create. An exact 640px, not sm: this app's sm breakpoint
          is 420px. */}
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 min-[640px]:grid min-[640px]:grid-cols-[1fr_50%_1fr]">
        <h1 className="text-2xl font-bold">Pokémon</h1>
        <div className="order-last basis-full min-[640px]:order-none">
          <TextField
            icon={<SearchIcon className="text-text-dim size-4" />}
            label="Search"
            type="search"
            value={search}
            onChange={setSearch}
          />
        </div>
        <Button
          className="ml-auto min-[640px]:justify-self-end"
          icon={PlusIcon}
          type="button"
          onClick={() => void navigate({ to: '/pokemon/new' })}
        >
          Create
        </Button>
      </div>

      {isLibraryPending ? (
        <p className="text-text-dim text-sm">Loading…</p>
      ) : libraryError ? (
        <p className="text-sm text-red-500">
          Failed to load library: {libraryError.message}
        </p>
      ) : rows.length === 0 ? (
        <p className="text-text-dim text-sm">
          {debouncedSearch
            ? `No templates match "${debouncedSearch}".`
            : 'No library templates yet. Save a Pokémon from a team, or create one above.'}
        </p>
      ) : (
        <div className="border-border bg-surface overflow-hidden rounded-lg border shadow-sm">
          {/* table-fixed: the date columns have a fixed width, and Name,
              Item, and Ability share the rest equally. Long text in a cell
              is cut with an ellipsis. */}
          <table className="w-full table-fixed text-left text-sm">
            <thead className="border-border text-text-muted border-b text-xs">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const sorted = header.column.getIsSorted()
                    return (
                      <th
                        aria-sort={
                          sorted === 'asc'
                            ? 'ascending'
                            : sorted === 'desc'
                              ? 'descending'
                              : undefined
                        }
                        className={`px-3 py-2 font-medium ${COLUMN_CLASS[header.column.id]?.th ?? ''}`}
                        key={header.id}
                        scope="col"
                      >
                        <button
                          className={`hover:text-text inline-flex cursor-pointer items-center gap-1 uppercase ${sorted ? 'text-text' : ''}`}
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <table.FlexRender header={header} />
                          <ChevronUpIcon
                            className={`h-3 w-3 transition-transform ${sorted ? '' : 'invisible'} ${sorted === 'desc' ? 'rotate-180' : ''}`}
                          />
                        </button>
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  className="border-border-light hover:bg-surface-hover cursor-pointer border-b transition-colors last:border-b-0"
                  key={row.id}
                  onClick={() =>
                    void navigate({
                      to: '/pokemon/$slug',
                      params: { slug: row.original.slug },
                    })
                  }
                >
                  {row.getAllCells().map((cell) => (
                    <td
                      className={`px-3 py-1.5 ${COLUMN_CLASS[cell.column.id]?.td ?? ''}`}
                      key={cell.id}
                    >
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export const Route = createFileRoute('/_authenticated/_admin/pokemon/')({
  component: PokemonLibraryPage,
})
