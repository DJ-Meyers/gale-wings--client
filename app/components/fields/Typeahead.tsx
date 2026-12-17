import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

import { FieldLabel } from '~/components/fields/FieldLabel'
import {
  FIELD_CHEVRON_CLASS,
  FIELD_CHEVRON_PADDING_CLASS,
  fieldClass,
} from '~/components/fields/fieldClasses'
import {
  filterOptions as matchOptions,
  normalizeAliases,
} from '~/components/fields/typeaheadMatch'
import { ChevronDownIcon } from '~/components/icons'

// Right padding leaves room for the dropdown chevron. font-normal keeps the
// value regular-weight even when a parent sets a bolder font.
const INPUT_CLASS = fieldClass(
  'md',
  `font-normal ${FIELD_CHEVRON_PADDING_CLASS.md}`,
)

interface Properties {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  // A first group (for example the species' own abilities). When set, the
  // list is: these options, a divider, the empty option (if allowEmpty),
  // then `options`. The divider shows only when both sides have entries.
  leadingOptions?: readonly string[]
  // Short names keyed by option, from @dj-meyers/gale-wings/aliases
  // (speciesAliases, itemAliases, moveAliases). An option also matches when
  // one of its aliases contains the query: 'indd' finds both Indeedee forms
  // ('indd', 'inddf'), 'bascf' finds only Basculegion-F.
  aliases?: Readonly<Partial<Record<string, readonly string[]>>>
  allowEmpty?: boolean
  emptyLabel?: string
  getLabel?: (value: string) => string
  className?: string
  disabled?: boolean
  // No effect at this time: with the labels hidden, every typeahead has the
  // same spacing. Kept so that dense layouts can still mark their fields.
  compact?: boolean
  // A small (20px) icon at the start of the input (see FieldIcons.tsx), in
  // place of the hidden label. null keeps the icon space with nothing in it
  // (a move field with no move yet), so its text still lines up.
  icon?: ReactNode
}

export const Typeahead = ({
  label,
  value,
  onChange,
  options,
  leadingOptions = [],
  aliases,
  allowEmpty = false,
  emptyLabel = '(none)',
  getLabel,
  className,
  disabled = false,
  icon,
}: Properties) => {
  const displayValue = useCallback(
    (v: string) => (getLabel ? getLabel(v) : v),
    [getLabel],
  )
  const [query, setQuery] = useState(() => displayValue(value))
  const [open, setOpen] = useState(false)
  const [highlightIndex, setHighlightIndex] = useState(-1)
  // Whether `query` should filter the list. False right after focusing, so the
  // current value isn't treated as a filter — the field opens to every option.
  const [filterActive, setFilterActive] = useState(false)
  const containerReference = useRef<HTMLDivElement>(null)
  const listReference = useRef<HTMLUListElement>(null)
  const inputReference = useRef<HTMLInputElement>(null)
  const inputId = useId()
  // Set on focus so the next mouseup preserves the select-all instead of
  // collapsing it to a caret (see onMouseUp).
  const selectAllOnMouseUp = useRef(false)

  useEffect(() => {
    setQuery(displayValue(value))
  }, [value, displayValue])

  // Normalize the aliases once per alias map, not on every keystroke.
  const normalizedAliases = useMemo(() => normalizeAliases(aliases), [aliases])
  const filterOptions = (list: readonly string[]) =>
    filterActive
      ? matchOptions(list, query, normalizedAliases, displayValue)
      : list
  const leading = filterOptions(leadingOptions)
  const rest = [...(allowEmpty ? [''] : []), ...filterOptions(options)]

  // Selectable entries only; the divider is not one, so the keyboard skips
  // it. It renders before the entry at `dividerIndex`.
  const allItems = [...leading, ...rest]
  const dividerIndex =
    leading.length > 0 && rest.length > 0 ? leading.length : -1

  const handleSelect = useCallback(
    (item: string) => {
      onChange(item)
      setQuery(displayValue(item))
      setOpen(false)
      setHighlightIndex(-1)
      setFilterActive(false)
    },
    [onChange, displayValue],
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value)
    setOpen(true)
    setHighlightIndex(-1)
    setFilterActive(true)
  }

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (disabled) return
    setOpen(true)
    // Open to the full list (don't filter by the current value) and select all
    // so the next keystroke overwrites it — no need to backspace first.
    setFilterActive(false)
    selectAllOnMouseUp.current = true
    e.currentTarget.select()
  }

  // The chevron toggles the list, and flips (animated) while the list is open. preventDefault on mousedown keeps focus in
  // the input (no blur/refocus flicker). Focusing the input opens the list via
  // handleFocus; setOpen(true) also covers an input that already has focus
  // but was closed with Escape.
  const handleChevronMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    if (disabled) return
    if (open) {
      setOpen(false)
      setHighlightIndex(-1)
      return
    }
    inputReference.current?.focus()
    setOpen(true)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        setOpen(true)
        e.preventDefault()
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault()
        setHighlightIndex((index) => Math.min(index + 1, allItems.length - 1))
        break
      }
      case 'ArrowUp': {
        e.preventDefault()
        setHighlightIndex((index) => Math.max(index - 1, 0))
        break
      }
      case 'Enter': {
        e.preventDefault()
        if (highlightIndex >= 0 && highlightIndex < allItems.length) {
          handleSelect(allItems[highlightIndex])
        }
        break
      }
      case 'Escape': {
        // Cancel the edit: revert the input to the current value rather than
        // leaving the typed text stranded (the value itself never changed).
        setOpen(false)
        setHighlightIndex(-1)
        setQuery(displayValue(value))
        setFilterActive(false)
        break
      }
    }
  }

  useEffect(() => {
    if (highlightIndex >= 0 && listReference.current) {
      // By data-index, not child position: the divider is also a child.
      const item = listReference.current.querySelector<HTMLElement>(
        `[data-index="${highlightIndex}"]`,
      )
      item?.scrollIntoView({ block: 'nearest' })
    }
  }, [highlightIndex])

  useEffect(() => {
    if (disabled) return
    const handler = (e: MouseEvent) => {
      if (
        containerReference.current &&
        !containerReference.current.contains(e.target as Node)
      ) {
        setOpen(false)
        setHighlightIndex(-1)
        setQuery(displayValue(value))
        setFilterActive(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [value, displayValue, disabled])

  return (
    <div
      className={`relative mb-3 ${className ?? ''}`}
      ref={containerReference}
    >
      {/* Screen-reader-only; the label shows as the placeholder. */}
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <div className="relative">
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1.5 flex size-5 -translate-y-1/2 items-center justify-center"
          >
            {icon}
          </span>
        )}
        <input
          autoComplete="off"
          className={`${INPUT_CLASS} ${icon !== undefined ? 'pl-8' : ''}`}
          disabled={disabled}
          id={inputId}
          ref={inputReference}
          placeholder={label}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          onMouseUp={(e) => {
            // A focusing click's mouseup would collapse the onFocus select-all to
            // a caret; suppress it once so the selection (and overwrite-on-type)
            // survives. Later clicks place the caret normally.
            if (selectAllOnMouseUp.current) {
              e.preventDefault()
              selectAllOnMouseUp.current = false
            }
          }}
        />
        <ChevronDownIcon
          aria-hidden="true"
          className={`text-text-muted absolute top-1/2 -translate-y-1/2 transition duration-150 motion-reduce:transition-none ${FIELD_CHEVRON_CLASS.md} ${open && !disabled ? 'rotate-180' : ''} ${disabled ? 'cursor-not-allowed opacity-60' : 'hover:text-text cursor-pointer'}`}
          onMouseDown={handleChevronMouseDown}
        />
      </div>
      {open && !disabled && (
        <ul
          className="bg-surface border-border absolute right-0 left-0 z-20 max-h-[200px] list-none overflow-y-auto rounded-b border border-t-0 shadow-md"
          ref={listReference}
        >
          {allItems.length === 0 && (
            <li className="text-text-dim cursor-default px-2 py-1 text-sm italic">
              No matches
            </li>
          )}
          {allItems.flatMap((item, index) => [
            ...(index === dividerIndex
              ? [
                  <li
                    aria-hidden
                    className="border-border my-1 border-t"
                    key="__divider__"
                    role="separator"
                  />,
                ]
              : []),
            <li
              className={`cursor-pointer px-2 py-1 text-sm ${index === highlightIndex ? 'bg-highlight' : ''} ${item === value ? 'font-semibold' : ''}`}
              data-index={index}
              key={item || '__empty__'}
              onMouseDown={(e) => {
                e.preventDefault()
                handleSelect(item)
              }}
              onMouseEnter={() => setHighlightIndex(index)}
            >
              {item ? displayValue(item) : emptyLabel}
            </li>,
          ])}
        </ul>
      )}
    </div>
  )
}
