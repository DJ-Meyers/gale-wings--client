import { NumberField } from '~/components/fields/NumberField'
import { StatDisplay } from '~/components/pokemon/StatDisplay'
import type { StatKey } from '~/types'

import { MAX_SP_PER_STAT, SP_STEP } from '~/utils/pokemonStats'

interface Properties {
  stat: StatKey
  sp: number
  rawStat: number | null
  natureMod?: '+' | '-'
  onStatPointChange: (value: number) => void
}

// Layout only; the look comes from NumberField. Square left corners butt
// against the stat chip.
const inputClass = 'min-w-16 flex-1 rounded-l-none'

export const StatFieldRow = ({
  stat,
  sp,
  rawStat,
  natureMod,
  onStatPointChange,
}: Properties) => (
  <div className="flex min-w-[98px] flex-1 basis-[calc(33.333%-0.5rem)] items-center">
    <StatDisplay
      flushRight
      natureMod={natureMod}
      stat={stat}
      total={rawStat}
      variant="labeled"
    />
    <NumberField
      className={inputClass}
      max={MAX_SP_PER_STAT}
      min={0}
      step={SP_STEP}
      value={sp}
      onChange={onStatPointChange}
    />
  </div>
)
