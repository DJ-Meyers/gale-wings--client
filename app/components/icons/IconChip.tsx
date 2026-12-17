import { type CSSProperties, type ReactNode } from 'react'

// Hover, keyboard-focus, and pressed states for a chip inside a `group`
// button. The chip color is an inline style, so a hover color class cannot
// change it: a filter does. Hover lightens the chip, and a press darkens it.
// Light mode lightens less, so the white icon keeps its contrast.
export const ACTION_CHIP_HOVER_CLASS =
  'transition-[filter] duration-150 group-hover:brightness-130 light:group-hover:brightness-110 group-focus-visible:brightness-130 light:group-focus-visible:brightness-110 group-active:brightness-90 light:group-active:brightness-90'

// Shared badge wrapper for the toggle icons: a rounded color chip sized to the
// surrounding text. `color` sets both the fill and the `--icon-glow` variable
// that the active-toggle glow reads (see ToggleIconButton in components/ui),
// so the glow always matches the chip's color.
//
// `title` is optional: when the chip lives inside a ToggleIconButton (which sets
// its own, more specific `title`/`aria-label`), omit it so the chip's generic
// title doesn't shadow the button's tooltip on hover.
export const IconChip = ({
  color,
  title,
  className = '',
  children,
}: {
  color: string
  title?: string
  className?: string
  children: ReactNode
}) => (
  <span
    className={`mx-[0.1em] inline-flex items-center justify-center rounded-sm align-[-0.15em] ${className}`}
    style={
      {
        backgroundColor: color,
        '--icon-glow': color,
        // 1.25em: exactly 20px at the default 16px text size, and still
        // scales with the surrounding text. SwapIcon and WindIcon match it.
        width: '1.25em',
        height: '1.25em',
      } as CSSProperties
    }
    title={title}
  >
    {children}
  </span>
)
