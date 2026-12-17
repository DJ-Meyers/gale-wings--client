import { toID } from '@dj-meyers/gale-wings/aliases'
import { gen } from '@dj-meyers/gale-wings/calc'
import { typeColor, type PokemonType } from '@dj-meyers/gale-wings/constants'
import { useState, type CSSProperties } from 'react'

import { itemSpriteUrl } from '~/components/icons/ItemIcon'
import { moveTypeGlyphUrl } from '~/components/icons/MoveTypeIcon'

// Leading icons for the typeahead fields, in place of the (hidden) field
// labels; see the `icon` prop of Typeahead. The item
// sprites are Scarlet/Violet art from serebii's itemdex, resized to 40px, in
// public/assets/field-icons/.
const ICON_BASE = '/assets/field-icons'

// Loaded Dice stands in for "no item", and for an item whose sprite fails.
const NO_ITEM_ICON = `${ICON_BASE}/loadeddice.png`

// One mint per raised stat (the mint color shows the stat in the games), not
// one per nature: Adamant for every +Atk nature, Modest for every +SpA nature,
// and so on. A neutral nature (or none) gets the Serious mint.
const MINT_BY_RAISED_STAT: Record<string, string> = {
  atk: 'adamantmint',
  def: 'boldmint',
  spa: 'modestmint',
  spd: 'calmmint',
  spe: 'timidmint',
}

const SpriteIcon = ({ src, fallback }: { src: string; fallback?: string }) => {
  const [failed, setFailed] = useState(false)
  return (
    <img
      alt=""
      className="size-5 object-contain"
      src={failed && fallback ? fallback : src}
      onError={() => setFailed(true)}
    />
  )
}

export const SpeciesFieldIcon = () => (
  <SpriteIcon src={`${ICON_BASE}/pokeball.png`} />
)

export const AbilityFieldIcon = () => (
  <SpriteIcon src={`${ICON_BASE}/abilitycapsule.png`} />
)

// The selected item's own sprite (the same one as ItemIcon). The key resets
// the failed state when the item changes.
export const ItemFieldIcon = ({ item }: { item: string }) =>
  item ? (
    <SpriteIcon key={item} fallback={NO_ITEM_ICON} src={itemSpriteUrl(item)} />
  ) : (
    <SpriteIcon src={NO_ITEM_ICON} />
  )

export const NatureFieldIcon = ({ nature }: { nature: string }) => {
  const n = nature ? gen.natures.get(toID(nature)) : undefined
  const raised = n && n.plus !== n.minus ? n.plus : undefined
  const mint = (raised && MINT_BY_RAISED_STAT[raised]) ?? 'seriousmint'
  return <SpriteIcon src={`${ICON_BASE}/${mint}.png`} />
}

// The move's type as on the team card's move chips: the type color behind a
// white type glyph.
const MoveTypeChip = ({ type }: { type: PokemonType }) => (
  <span
    className="move-chip flex size-5 items-center justify-center rounded-sm"
    style={{ '--type-bg': typeColor(type) } as CSSProperties}
    title={type}
  >
    <img
      alt=""
      className="size-3.5 object-contain brightness-0 invert"
      src={moveTypeGlyphUrl(type)}
    />
  </span>
)

// The selected move's type chip. null (keep the icon space, show nothing)
// when no move is set or the move has no real type.
export const moveFieldIcon = (move: string) => {
  const type = move ? gen.moves.get(toID(move))?.type : undefined
  return type && type !== '???' ? <MoveTypeChip type={type} /> : null
}
