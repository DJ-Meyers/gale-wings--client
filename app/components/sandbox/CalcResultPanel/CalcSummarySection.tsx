import { useDeferredValue, useEffect, useMemo, useState } from 'react'

import { toast } from 'sonner'

import {
  formatCalcCopyText,
  formatCalcSetup,
  formatPercent,
} from '~/calc/format-calc-setup'
import {
  KO_TIER_COLORS_OFFENSIVE,
  classifyKoTier,
} from '~/calc/classify-ko-range'
import {
  computeDamage,
  conditionalBasePower,
  type CalcSide,
} from '@dj-meyers/gale-wings/calc'
import { CheckIcon, CopyIcon } from '~/components/icons'
import { IconChip } from '~/components/icons/IconChip'
import { useTimedFlag } from '~/hooks/useTimedFlag'
import { useSandboxStore } from '~/sandbox/store'

const formatRange = (range: [number, number], maxHp: number): string =>
  `${formatPercent(range[0], maxHp)}% – ${formatPercent(range[1], maxHp)}%`

export const CalcSummarySection = () => {
  const attacker = useSandboxStore((s) => s.attacker)
  const defender = useSandboxStore((s) => s.defender)
  const attackerParams = useSandboxStore((s) => s.attackerCalcParameters)
  const defenderParams = useSandboxStore((s) => s.defenderCalcParameters)
  const attackerConditions = useSandboxStore((s) => s.attackerConditions)
  const defenderConditions = useSandboxStore((s) => s.defenderConditions)
  const fieldConditions = useSandboxStore((s) => s.fieldConditions)
  const isSingleTarget = useSandboxStore((s) => s.isSingleTarget)
  const setKoTier = useSandboxStore((s) => s.setKoTier)
  const [justCopied, markCopied] = useTimedFlag(1500)

  const attackerDeferred = useDeferredValue(attacker)
  const defenderDeferred = useDeferredValue(defender)
  const attackerParamsDeferred = useDeferredValue(attackerParams)
  const defenderParamsDeferred = useDeferredValue(defenderParams)
  const attackerConditionsDeferred = useDeferredValue(attackerConditions)
  const defenderConditionsDeferred = useDeferredValue(defenderConditions)
  const fieldConditionsDeferred = useDeferredValue(fieldConditions)
  const isSingleTargetDeferred = useDeferredValue(isSingleTarget)

  const result = useMemo(() => {
    const atkSide: CalcSide = {
      pokemon: attackerDeferred,
      params: attackerParamsDeferred,
      conditions: attackerConditionsDeferred,
    }
    const defSide: CalcSide = {
      pokemon: defenderDeferred,
      params: defenderParamsDeferred,
      conditions: defenderConditionsDeferred,
    }
    return computeDamage(
      atkSide,
      defSide,
      attackerParamsDeferred.move,
      fieldConditionsDeferred,
      { isSingleTarget: isSingleTargetDeferred },
    )
  }, [
    attackerDeferred,
    defenderDeferred,
    attackerParamsDeferred,
    defenderParamsDeferred,
    attackerConditionsDeferred,
    defenderConditionsDeferred,
    fieldConditionsDeferred,
    isSingleTargetDeferred,
  ])

  const koTier = classifyKoTier(result)

  // Condition-driven moves get their base power via overrides, which the calc's
  // desc() never surfaces — echo it in the title so the hidden input is visible.
  const moveBP = conditionalBasePower(attackerParams.move, attackerConditions)

  // Hold the result back briefly on first load so it doesn't slam in before
  // the user has oriented; later recalcs render immediately.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 500)
    return () => clearTimeout(t)
  }, [])

  // Publish the displayed KO tier so the parent panel can color its accent;
  // null while the skeleton is up or there's no result, matching the text.
  const accentTier = ready && result ? koTier : null
  useEffect(() => {
    setKoTier(accentTier)
  }, [accentTier, setKoTier])

  if (!ready) {
    return (
      <div aria-hidden className="animate-pulse">
        {/* Mirrors the real result rows so the card height stays fixed:
            title · damage range · KO-chance · damage-out-of-HP. */}
        <div className="bg-text-muted/20 mb-2 h-5 w-44 rounded" />
        <div className="bg-text-muted/20 h-9 w-40 rounded md:h-10" />
        <div className="bg-text-muted/15 mt-1 h-5 w-28 rounded" />
        <div className="bg-text-muted/15 mt-1 h-5 w-52 rounded" />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="text-text-muted text-sm">
        {attackerParams.move
          ? 'Calc unavailable — check species/move/ability are in the current regulation.'
          : 'Pick an attacking move to see the damage range.'}
      </div>
    )
  }

  const setup = `${formatCalcSetup(result.desc)}${moveBP === undefined ? '' : ` (${moveBP} BP)`}`

  const copyCalc = async () => {
    const text = formatCalcCopyText(
      setup,
      result.range,
      result.defenderMaxHp,
      result.koChance,
    )
    try {
      await navigator.clipboard.writeText(text)
      markCopied()
    } catch {
      toast.error('Could not copy the calc to the clipboard.')
    }
  }

  return (
    <div className="relative">
      {/* Same shape as the panel's swap button (a bare button around an
          IconChip with a white icon), in the action-chip gray. The chip
          turns green while the check mark confirms the copy. */}
      <button
        aria-label={justCopied ? 'Calc copied' : 'Copy calc'}
        className="absolute top-0 right-0 cursor-pointer border-none bg-transparent p-0 leading-none"
        title={justCopied ? 'Copied' : 'Copy calc'}
        type="button"
        onClick={copyCalc}
      >
        <IconChip
          className={`text-white ${justCopied ? 'done-pop' : ''}`}
          color={
            justCopied ? 'var(--color-green)' : 'var(--color-action-chip)'
          }
        >
          {justCopied ? (
            <CheckIcon className="h-[1em] w-[1em]" />
          ) : (
            <CopyIcon className="h-[1em] w-[1em]" />
          )}
        </IconChip>
      </button>
      {/* The Showdown-style setup (boosts, investment in stat points, items,
          field), without the damage numbers that the rows below show. Right
          padding keeps long setups clear of the copy button. */}
      <div className="text-text-heading mb-2 pr-8 text-sm font-medium">
        {setup}
      </div>
      <div
        key={`${result.range[0]}-${result.range[1]}`}
        className={`calc-pop text-3xl font-bold tabular-nums md:text-4xl ${KO_TIER_COLORS_OFFENSIVE[koTier]}`}
      >
        {formatRange(result.range, result.defenderMaxHp)}
      </div>
      {result.koChance && (
        <div
          className={`mt-1 text-sm font-medium tabular-nums ${KO_TIER_COLORS_OFFENSIVE[koTier]}`}
        >
          {result.koChance}
        </div>
      )}
      <div className="text-text-muted mt-1 text-sm tabular-nums">
        {result.range[0]} to {result.range[1]} damage out of{' '}
        {result.defenderMaxHp} HP
      </div>
    </div>
  )
}
