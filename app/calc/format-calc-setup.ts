// Turns @smogon/calc's desc() into a Champions-shaped title for the result card.
//
// desc() reads like
//   "+2 76+ Atk Dondozo Earthquake vs. 252 HP / 0 Def Kingambit in Grassy
//    Terrain: 56-68 (27 - 32.8%) -- 72% chance to 4HKO after ..."
// We keep only the setup (everything before the damage numbers), because the
// card already shows the range and KO chance below it, with our own rounding.
// The investment numbers are EVs (the calc only takes EVs), so each one is
// mapped back to Champions stat points: "76+ Atk" -> "10+ Atk".

const STAT_LABEL = '(?:HP|Atk|Def|SpA|SpD|Spe)'

// "<ev><nature mark?> <stat>", for example "252+ Atk", "0 HP", "76- SpD".
const EV_TOKEN = new RegExp(`\\b(\\d+)([+-]?) (${STAT_LABEL})\\b`, 'g')

// Start of the damage section: ": 56-68 (".
const DAMAGE_SECTION = /: \d+-\d+ \(/

// Inverse of statPointToEv in @dj-meyers/gale-wings/calc
// (sp === 0 ? 0 : 4 + (sp - 1) * 8). 1 SP = 4 EVs, 32 SP = 252 EVs.
export const evToStatPoint = (ev: number): number =>
  ev <= 0 ? 0 : Math.min(32, Math.round((ev - 4) / 8) + 1)

export const formatCalcSetup = (desc: string): string => {
  const damageStart = desc.search(DAMAGE_SECTION)
  const setup = damageStart === -1 ? desc : desc.slice(0, damageStart)
  return setup.replaceAll(
    EV_TOKEN,
    (_, ev: string, mark: string, stat: string) =>
      `${evToStatPoint(Number(ev))}${mark} ${stat}`,
  )
}

// Percent of max HP, one decimal, matching the result card's big number.
export const formatPercent = (damage: number, maxHp: number): string =>
  ((damage / maxHp) * 100).toFixed(1)

// The KO line under the damage range. @smogon/calc gives empty text when the
// move cannot KO within 9 hits (about 11% of max HP or less per hit) and for
// an immune hit. The line keeps a fallback in those cases, so the result card
// keeps its height when the calc changes, for example on an attacker swap.
export const formatKoChance = (koChance: string, maxDamage: number): string =>
  koChance || (maxDamage === 0 ? 'No damage' : 'Potential 10HKO or worse')

// The full Showdown-style line for the clipboard: the setup (in stat points),
// then damage, percent (our rounding), and KO chance.
//   "<setup>: 56-68 (27.1 - 32.9%) -- 72% chance to 4HKO after ..."
export const formatCalcCopyText = (
  setup: string,
  range: [number, number],
  maxHp: number,
  koChance: string,
): string => {
  const [lo, hi] = range
  const line = `${setup}: ${lo}-${hi} (${formatPercent(lo, maxHp)} - ${formatPercent(hi, maxHp)}%)`
  return koChance ? `${line} -- ${koChance}` : line
}
