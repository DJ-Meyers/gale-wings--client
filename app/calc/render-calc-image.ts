import { typeColor, type PokemonType } from '@dj-meyers/gale-wings/constants'
import { getSpriteUrl } from '@dj-meyers/gale-wings/sprites'

import { itemSpriteUrl } from '~/components/icons/ItemIcon'
import { moveTypeGlyphUrl } from '~/components/icons/MoveTypeIcon'

import type { KoTier } from './classify-ko-range'

// Draws a calc result as a shareable PNG card on a canvas: both sprites with
// the move (its type glyph and name) between them in its type color, the
// Showdown setup line, the damage range in the KO
// tier color, the KO chance, and the HP line. A held item shows as a badge
// on the lower-right corner of its sprite, as in the app.
//
// The card fills the whole image. Its corners are transparent, so the PNG
// sits on any chat background as a rounded card. It always uses the dark
// "Ink" palette, so a shared image looks the same in every theme. These hex
// values copy the dark tokens in app/index.css (a canvas cannot read CSS
// variables). Keep them in sync.
const INK_RAISED = '#1b1b1b'
const INK_CHIP = '#3a3a3a'
const TEXT = '#f5f5f5'
const TEXT_MUTED = '#a8a8a8'

const KO_TIER_HEX: Record<KoTier, string> = {
  0: '#4caf50',
  1: '#a3c44a',
  2: '#e8d44d',
  3: '#e8913a',
  4: '#e05555',
  5: TEXT_MUTED,
}

// The card is 1200 wide. Its height follows the content (see renderCalcImage).
// SCALE renders at 2× so the text stays sharp on high-density screens.
const WIDTH = 1200
const SCALE = 2
const PAD = 72
const RADIUS = 28
// Space under the last baseline. It matches the visible space above the
// sprites, which have their own transparent margin.
const BOTTOM_PAD = 52
const SPRITE_SIZE = 176
const ITEM_SIZE = 56
const ITEM_CHIP_PAD = 6
const GLYPH_SIZE = 30
const GLYPH_GAP = 10
// The weights the card draws with (see font()).
const FONT_WEIGHTS = [400, 500, 600, 700]

// The app font (Obvia Mono): read from the body, so the card always matches
// the page. Read at render time, when the stylesheet is loaded.
const fontFamily = () => getComputedStyle(document.body).fontFamily

export type CalcImageInput = {
  attackerSpecies: string
  attackerItem: string
  defenderSpecies: string
  defenderItem: string
  move: string
  moveType: PokemonType | undefined
  setup: string
  range: string
  koChance: string
  hpLine: string
  koTier: KoTier
}

// One load per image URL for the life of the page. The share button calls
// preloadCalcImageSprites when the result renders, so the click does not wait
// on the network (iOS drops the share permission after a slow await).
const imageCache = new Map<string, Promise<HTMLImageElement | null>>()

const loadImage = (
  url: string | undefined,
): Promise<HTMLImageElement | null> => {
  if (!url) return Promise.resolve(null)
  let pending = imageCache.get(url)
  if (!pending) {
    pending = new Promise((resolve) => {
      const img = new Image()
      // The Pokémon sprites come from jsDelivr, which sends CORS headers.
      // Without this attribute a cross-origin image taints the canvas and
      // toBlob throws. An image without CORS headers fails to load and is
      // left out instead.
      img.crossOrigin = 'anonymous'
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = url
    })
    imageCache.set(url, pending)
  }
  return pending
}

const loadSprite = (species: string) =>
  loadImage(getSpriteUrl(species) ?? getSpriteUrl('Ditto'))

const loadItem = (item: string) =>
  item ? loadImage(itemSpriteUrl(item)) : Promise.resolve(null)

// The glyphs are bundled with the app (same origin), so they do not taint
// the canvas.
const loadGlyph = (type: PokemonType | undefined) =>
  type ? loadImage(moveTypeGlyphUrl(type)) : Promise.resolve(null)

// A canvas draws with a web font only after the browser loads it; before
// that it silently falls back. @font-face files load on first use, so ask for
// each weight once and wait for it.
let fontsReady: Promise<unknown> | undefined
const loadFonts = () => {
  fontsReady ??= Promise.all(
    FONT_WEIGHTS.map((weight) =>
      document.fonts.load(`${weight} 32px ${fontFamily()}`),
    ),
  ).catch(() => undefined)
  return fontsReady
}

export const preloadCalcImageSprites = (
  ...sides: { species: string; item: string }[]
): void => {
  void loadFonts()
  for (const { species, item } of sides) {
    void loadSprite(species)
    void loadItem(item)
  }
}

const font = (weight: number, size: number) =>
  `${weight} ${size}px ${fontFamily()}`

// The glyphs ship as dark silhouettes. Recolor one white (as MoveTypeIcon
// does with `brightness-0 invert`): draw it, then fill only its pixels.
const whiteGlyph = (glyph: HTMLImageElement): HTMLCanvasElement => {
  const size = GLYPH_SIZE * SCALE
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  ctx.drawImage(glyph, 0, 0, size, size)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = TEXT
  ctx.fillRect(0, 0, size, size)
  return canvas
}

const SETUP_FONT = font(500, 28)

// Greedy word wrap. Lines past maxLines collapse into a final line with an
// ellipsis, so a very long setup never pushes the damage off the card.
const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] => {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  let last = kept[maxLines - 1]
  while (last && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1)
  }
  kept[maxLines - 1] = `${last.trimEnd()}…`
  return kept
}

const drawSprite = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  itemImg: HTMLImageElement | null,
  x: number,
  y: number,
  mirror: boolean,
) => {
  if (img) {
    ctx.save()
    if (mirror) {
      ctx.translate(x + SPRITE_SIZE, y)
      ctx.scale(-1, 1)
      ctx.drawImage(img, 0, 0, SPRITE_SIZE, SPRITE_SIZE)
    } else {
      ctx.drawImage(img, x, y, SPRITE_SIZE, SPRITE_SIZE)
    }
    ctx.restore()
  }
  // The badge goes on top of the sprite.
  if (itemImg) drawItemBadge(ctx, itemImg, x, y)
}

// The held item on a neutral chip at the lower-right corner of the sprite,
// like the large PokemonWithItemIcon in the app. The sprites have a wide
// transparent margin, so the badge sits inside the sprite box.
const drawItemBadge = (
  ctx: CanvasRenderingContext2D,
  itemImg: HTMLImageElement,
  spriteX: number,
  spriteY: number,
) => {
  const chip = ITEM_SIZE + ITEM_CHIP_PAD * 2
  const chipX = spriteX + SPRITE_SIZE - chip + 8
  const chipY = spriteY + SPRITE_SIZE - chip - 4
  ctx.save()
  ctx.globalAlpha = 0.85
  ctx.fillStyle = INK_CHIP
  ctx.beginPath()
  ctx.roundRect(chipX, chipY, chip, chip, 10)
  ctx.fill()
  ctx.restore()
  ctx.drawImage(
    itemImg,
    chipX + ITEM_CHIP_PAD,
    chipY + ITEM_CHIP_PAD,
    ITEM_SIZE,
    ITEM_SIZE,
  )
}

// The move in a pill between the sprites (its white type glyph, then its
// name, as on the move chips in the app), with an arrow that points at the
// defender. Both take the move's type color.
const drawMove = (
  ctx: CanvasRenderingContext2D,
  move: string,
  glyph: HTMLImageElement | null,
  color: string,
  centerX: number,
  centerY: number,
  maxWidth: number,
) => {
  ctx.font = font(600, 30)
  const glyphWidth = glyph ? GLYPH_SIZE + GLYPH_GAP : 0
  const label = wrapText(ctx, move, maxWidth - 48 - glyphWidth, 1)[0] ?? ''
  const contentWidth = glyphWidth + ctx.measureText(label).width
  const pillWidth = contentWidth + 48
  const pillHeight = 56

  ctx.strokeStyle = color
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(centerX - maxWidth / 2, centerY)
  ctx.lineTo(centerX + maxWidth / 2, centerY)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(centerX + maxWidth / 2 + 14, centerY)
  ctx.lineTo(centerX + maxWidth / 2 - 6, centerY - 14)
  ctx.lineTo(centerX + maxWidth / 2 - 6, centerY + 14)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.roundRect(
    centerX - pillWidth / 2,
    centerY - pillHeight / 2,
    pillWidth,
    pillHeight,
    pillHeight / 2,
  )
  ctx.fill()
  const contentX = centerX - contentWidth / 2
  if (glyph) {
    ctx.drawImage(
      whiteGlyph(glyph),
      contentX,
      centerY - GLYPH_SIZE / 2,
      GLYPH_SIZE,
      GLYPH_SIZE,
    )
  }
  ctx.fillStyle = TEXT
  ctx.textBaseline = 'middle'
  ctx.fillText(label, contentX + glyphWidth, centerY + 1)
  ctx.textBaseline = 'alphabetic'
}

export const renderCalcImage = async (input: CalcImageInput): Promise<Blob> => {
  const [attackerImg, defenderImg, attackerItemImg, defenderItemImg, glyph] =
    await Promise.all([
      loadSprite(input.attackerSpecies),
      loadSprite(input.defenderSpecies),
      loadItem(input.attackerItem),
      loadItem(input.defenderItem),
      loadGlyph(input.moveType),
      loadFonts(),
    ])

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D is not available')

  // Wrap the setup before sizing the canvas: the card is only as tall as its
  // content, so a one-line setup gives a shorter image than a three-line one.
  // (Setting the canvas size resets the context, so measure first.)
  const textWidth = WIDTH - PAD * 2
  ctx.font = SETUP_FONT
  const setupLines = wrapText(ctx, input.setup, textWidth, 3)

  // Text baselines, top to bottom.
  const spriteY = 44
  const setupY = spriteY + SPRITE_SIZE + 52
  const rangeY = setupY + (setupLines.length - 1) * 38 + 112
  const koY = rangeY + 48
  const hpY = koY + 42
  const height = hpY + BOTTOM_PAD

  canvas.width = WIDTH * SCALE
  canvas.height = height * SCALE
  ctx.scale(SCALE, SCALE)

  const tierColor = KO_TIER_HEX[input.koTier]

  // The raised card fills the canvas. Outside its rounded corners the canvas
  // stays transparent. The KO-tier accent on the left edge matches the result
  // panel in the app.
  ctx.fillStyle = INK_RAISED
  ctx.beginPath()
  ctx.roundRect(0, 0, WIDTH, height, RADIUS)
  ctx.fill()
  ctx.save()
  ctx.clip()
  ctx.fillStyle = tierColor
  ctx.fillRect(0, 0, 12, height)
  ctx.restore()

  // Sprites: the attacker faces right (mirrored front sprite), the defender
  // faces left, as in a battle.
  drawSprite(ctx, attackerImg, attackerItemImg, PAD, spriteY, true)
  drawSprite(
    ctx,
    defenderImg,
    defenderItemImg,
    WIDTH - PAD - SPRITE_SIZE,
    spriteY,
    false,
  )
  const gap = WIDTH - PAD * 2 - SPRITE_SIZE * 2
  drawMove(
    ctx,
    input.move,
    glyph,
    typeColor(input.moveType),
    WIDTH / 2,
    spriteY + SPRITE_SIZE / 2,
    gap - 64,
  )

  ctx.fillStyle = TEXT
  ctx.font = SETUP_FONT
  setupLines.forEach((line, i) => ctx.fillText(line, PAD, setupY + i * 38))

  ctx.fillStyle = tierColor
  ctx.font = font(700, 84)
  ctx.fillText(input.range, PAD, rangeY)

  ctx.font = font(500, 32)
  ctx.fillText(input.koChance, PAD, koY)

  ctx.fillStyle = TEXT_MUTED
  ctx.font = font(400, 26)
  ctx.fillText(input.hpLine, PAD, hpY)

  // A quiet mark on the HP line, so it adds no height to the card.
  ctx.globalAlpha = 0.4
  ctx.font = font(400, 18)
  ctx.textAlign = 'right'
  ctx.fillText('galewings.com', WIDTH - PAD, hpY)
  ctx.globalAlpha = 1

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Canvas export failed')),
      'image/png',
    )
  })
}
