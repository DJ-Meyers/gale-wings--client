import { BoostSelectField } from '~/components/fields/BoostSelectField'
import { useModifiers } from '~/hooks/calc/useModifiers'

import type { StatBoostKey } from '~/calc/types'

interface Properties {
  stat: StatBoostKey
  label: string
  side: 'player' | 'opponent'
}

export const StatBoostField = ({ stat, label, side }: Properties) => {
  const { boosts, setBoost } = useModifiers(side)

  return (
    <label className="flex items-center gap-1.5">
      <span className="text-text-dim text-[0.7rem] font-semibold">{label}</span>
      <div className="w-14">
        <BoostSelectField
          className="text-center"
          value={boosts[stat]}
          onChange={(value) => setBoost(stat, value)}
        />
      </div>
    </label>
  )
}
