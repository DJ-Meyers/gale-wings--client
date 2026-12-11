import { useDeferredValue, useEffect, useMemo, useState } from 'react'

import { toast } from 'sonner'

import {
  formatCalcCopyText,
  formatCalcSetup,
  formatKoChance,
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
import {
  preloadCalcImageSprites,
  renderCalcImage,
} from '~/calc/render-calc-image'
import { shareImage } from '~/calc/share-image'
import { CheckIcon, CopyIcon, ShareIcon } from '~/components/icons'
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
  const [justShared, markShared] = useTimedFlag(1500)

  // Load the sprites and items before the share click, so the image renders
  // without a network wait (iOS cancels the share sheet after a slow await).
  useEffect(() => {
    preloadCalcImageSprites(
      { species: attacker.species, item: attacker.item ?? '' },
      { species: defender.species, item: defender.item ?? '' },
    )
  }, [attacker.species, attacker.item, defender.species, defender.item])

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

  const koLine = formatKoChance(result.koChance, result.range[1])
  const hpLine = `${result.range[0]} to ${result.range[1]} damage out of ${result.defenderMaxHp} HP`

  const shareCalc = async () => {
    // Start the render here and pass the pending blob, so the clipboard write
    // still counts as part of the click (Safari requires that).
    const image = renderCalcImage({
      attackerSpecies: attacker.species,
      attackerItem: attacker.item ?? '',
      defenderSpecies: defender.species,
      defenderItem: defender.item ?? '',
      move: attackerParams.move,
      // The type the move hit with (Weather Ball, Terrain Pulse, -ate
      // abilities, and more), not its dex type.
      moveType: result.moveType,
      setup,
      range: formatRange(result.range, result.defenderMaxHp),
      koChance: koLine,
      hpLine,
      koTier,
    })
    const fileName = `${attacker.species}-vs-${defender.species}`
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, '-')
    try {
      const outcome = await shareImage(image, `${fileName}.png`)
      if (outcome === 'shared' || outcome === 'copied') markShared()
      if (outcome === 'copied') toast.success('Calc image copied.')
      if (outcome === 'downloaded') toast.success('Calc image downloaded.')
    } catch {
      toast.error('Could not make the calc image.')
    }
  }

  return (
    <div className="relative">
      {/* Same shape as the panel's swap button (a bare button around an
          IconChip with a white icon), in the action-chip gray. Each chip
          turns green while its check mark confirms the action. */}
      <div className="absolute top-0 right-0 flex gap-1">
        <button
          aria-label={justShared ? 'Calc image shared' : 'Share calc image'}
          className="cursor-pointer border-none bg-transparent p-0 leading-none"
          title={justShared ? 'Shared' : 'Share calc image'}
          type="button"
          onClick={shareCalc}
        >
          <IconChip
            className={`text-white ${justShared ? 'done-pop' : ''}`}
            color={
              justShared ? 'var(--color-green)' : 'var(--color-action-chip)'
            }
          >
            {justShared ? (
              <CheckIcon className="h-[1em] w-[1em]" />
            ) : (
              <ShareIcon className="h-[1em] w-[1em]" />
            )}
          </IconChip>
        </button>
        <button
          aria-label={justCopied ? 'Calc copied' : 'Copy calc'}
          className="cursor-pointer border-none bg-transparent p-0 leading-none"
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
      </div>
      {/* The Showdown-style setup (boosts, investment in stat points, items,
          field), without the damage numbers that the rows below show. Right
          padding keeps long setups clear of the share and copy buttons.
          min-h-5 holds one line (text-sm) when the setup is empty: the calc
          gives no desc for an immune hit. */}
      <div className="text-text-heading mb-2 min-h-5 pr-14 text-sm font-medium">
        {setup}
      </div>
      <div
        key={`${result.range[0]}-${result.range[1]}`}
        className={`calc-pop text-3xl font-bold tabular-nums md:text-4xl ${KO_TIER_COLORS_OFFENSIVE[koTier]}`}
      >
        {formatRange(result.range, result.defenderMaxHp)}
      </div>
      {/* Always rendered, with a fallback when the calc gives no KO text,
          so the card keeps its height when the result changes. */}
      <div
        className={`mt-1 text-sm font-medium tabular-nums ${KO_TIER_COLORS_OFFENSIVE[koTier]}`}
      >
        {koLine}
      </div>
      <div className="text-text-muted mt-1 text-sm tabular-nums">
        {hpLine}
      </div>
    </div>
  )
}
