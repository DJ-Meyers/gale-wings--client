import type { CSSProperties } from 'react'
import type { StatKey } from '~/types'
import { formatStatSubLabel } from '~/utils/pokemonStats'

// Each chip exposes two hues to the CSS (see .stat-chip in index.css): --stat is
// the pastel used for the value text, --stat-fill is the darker same-hue fill the
// chip uses in light mode (where the pastels are unreadable as text on white).
// The var() references are spelled out as literals (not built from `stat`) so
// Tailwind's source scan keeps the theme variables instead of tree-shaking them.
const STAT_STYLES: Record<
  StatKey,
  { label: string; color: string; fill: string }
> = {
  hp: { label: 'HP', color: 'var(--color-stat-hp)', fill: 'var(--color-stat-hp-fill)' },
  atk: { label: 'Atk', color: 'var(--color-stat-atk)', fill: 'var(--color-stat-atk-fill)' },
  def: { label: 'Def', color: 'var(--color-stat-def)', fill: 'var(--color-stat-def-fill)' },
  spa: { label: 'SpA', color: 'var(--color-stat-spa)', fill: 'var(--color-stat-spa-fill)' },
  spd: { label: 'SpD', color: 'var(--color-stat-spd)', fill: 'var(--color-stat-spd-fill)' },
  spe: { label: 'Spe', color: 'var(--color-stat-spe)', fill: 'var(--color-stat-spe-fill)' },
}

export const StatDisplay = ({
  stat,
  sp,
  total,
  natureMod,
  className,
  variant = 'compact',
  flushRight = false,
}: {
  stat: StatKey
  sp?: number
  total: number | null
  natureMod?: '+' | '-'
  className?: string
  variant?: 'compact' | 'labeled'
  flushRight?: boolean
}) => {
  const { label, color, fill } = STAT_STYLES[stat]
  const radiusClass = flushRight ? 'rounded-l' : 'rounded'
  // Flush against an input: stretch to the row height so the chip always
  // matches the input next to it (34px for a panel field), not a fixed value.
  // The smaller py keeps the chip's own content (30.5px) under the input
  // height, so the input sets the row height.
  const labeledSizeClass = flushRight
    ? 'w-[34px] shrink-0 self-stretch py-1'
    : 'size-[34px] shrink-0 py-1.5'

  return (
    <div
      className={`stat-chip flex flex-col items-center justify-center px-2 ${variant === 'labeled' ? '' : 'py-1.5'} ${radiusClass} ${variant === 'labeled' ? labeledSizeClass : ''} ${className ?? ''}`}
      style={{ '--stat': color, '--stat-fill': fill } as CSSProperties}
    >
      {variant === 'labeled' ? (
        <>
          <span className="text-text text-[8px] leading-tight">
            {label}
          </span>
          <span className="stat-chip-value text-[10px] leading-tight font-semibold">
            {total ?? '?'}
          </span>
        </>
      ) : (
        <>
          <span className="stat-chip-value text-[10px] leading-tight font-semibold">
            {total ?? '?'}
          </span>
          <span className="text-text text-[8px] leading-tight">
            {formatStatSubLabel(sp, natureMod, label)}
          </span>
        </>
      )}
    </div>
  )
}
