import { BoostSelectField } from '~/components/fields/BoostSelectField'
import { NumberField } from '~/components/fields/NumberField'
import { ChevronDownIcon, ChevronUpIcon } from '~/components/icons'
import { StatDisplay } from '~/components/pokemon/StatDisplay'
import type { StatKey } from '~/types'
import { MAX_SP_PER_STAT, SP_STEP } from '~/utils/pokemonStats'

const STAT_LABEL: Record<StatKey, string> = {
  hp: 'HP',
  atk: 'Atk',
  def: 'Def',
  spa: 'SpA',
  spd: 'SpD',
  spe: 'Spe',
}

const boostColor = (boost: number) =>
  boost > 0 ? 'text-green' : boost < 0 ? 'text-red' : 'text-text-muted'

interface Properties {
  stat: StatKey
  sp: number
  rawStat: number | null
  natureMod?: '+' | '-'
  onStatPointChange: (value: number) => void
  // Set only where the row edits a calc scenario (the sandbox panels).
  boost?: {
    value: number
    onChange: (value: number) => void
  }
  // The compact boost layout with no boost select (HP has no boost, so its
  // SP input fills the group width).
  boostLayout?: boolean
}

// Layout only; the look comes from NumberField. Square left corners butt
// against the stat chip.
const inputClass = 'min-w-16 flex-1 rounded-l-none'

// The compact input hides the native spinner: on macOS it is an opaque
// system control that covers the second digit. SpCarets draws the
// replacement. pr-3 keeps the digits clear of the carets.
const compactInputClass =
  'rounded-l-none pr-3 tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'

const caretClass =
  'text-text-muted hover:text-text flex h-1/2 w-2.5 cursor-pointer items-center justify-center border-none bg-transparent p-0 disabled:cursor-not-allowed disabled:opacity-30'

// Up/down carets at the right edge of the compact SP input, with no
// background. Like the native spinner, they show on hover and on focus.
// tabIndex -1: the arrow keys already step a focused number input.
const SpCarets = ({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) => (
  <div className="absolute inset-y-0 right-0.5 flex flex-col justify-center py-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
    <button
      aria-label={`Raise ${label} SP`}
      className={caretClass}
      disabled={value >= MAX_SP_PER_STAT}
      tabIndex={-1}
      type="button"
      onClick={() => onChange(Math.min(MAX_SP_PER_STAT, value + SP_STEP))}
    >
      <ChevronUpIcon className="size-2.5" />
    </button>
    <button
      aria-label={`Lower ${label} SP`}
      className={caretClass}
      disabled={value <= 0}
      tabIndex={-1}
      type="button"
      onClick={() => onChange(Math.max(0, value - SP_STEP))}
    >
      <ChevronDownIcon className="size-2.5" />
    </button>
  </div>
)

export const StatFieldRow = ({
  stat,
  sp,
  rawStat,
  natureMod,
  onStatPointChange,
  boost,
  boostLayout = false,
}: Properties) => {
  const compact = !!boost || boostLayout
  const input = (
    <NumberField
      className={compact ? compactInputClass : inputClass}
      max={MAX_SP_PER_STAT}
      min={0}
      step={SP_STEP}
      value={sp}
      onChange={onStatPointChange}
    />
  )

  return (
    // Three stats per row that grow with the panel. The basis takes off this
    // row's share of the parent's gap-2. With boosts, the minimum group width
    // is 8.5rem: the 34px chip, a 3rem SP input (padding, two digits, and the
    // carets), a 0.375rem gap, and the 3rem boost select ('+6' and a small
    // chevron). Below three minimums, the row wraps. Only the SP input grows,
    // and HP's input also takes the space of the missing select.
    <div
      className={`flex flex-1 basis-[calc(33.333%-0.5rem)] items-center ${
        compact ? 'min-w-[8.5rem]' : 'min-w-[98px]'
      }`}
    >
      <StatDisplay
        flushRight
        natureMod={natureMod}
        stat={stat}
        total={rawStat}
        variant="labeled"
      />
      {compact ? (
        <div className="group relative min-w-0 flex-1">
          {input}
          <SpCarets
            label={STAT_LABEL[stat]}
            value={sp}
            onChange={onStatPointChange}
          />
        </div>
      ) : (
        input
      )}
      {boost && (
        // A select of −6..+6 at the right end of the row. 0 shows as '+0', so
        // it reads as a boost and not as a second SP value.
        <div className={`ml-1.5 w-12 shrink-0 ${boostColor(boost.value)}`}>
          <BoostSelectField
            aria-label={`${STAT_LABEL[stat]} boost`}
            className="font-semibold tabular-nums"
            dense
            size="md"
            value={boost.value}
            zeroLabel="+0"
            onChange={boost.onChange}
          />
        </div>
      )}
    </div>
  )
}
