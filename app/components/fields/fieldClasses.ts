// Shared look for every form control (TextField, NumberField, TextAreaField,
// SelectField, Typeahead): an input-fill box with a bottom underline that takes
// the surrounding --field-accent on hover and focus, so fields read as
// interactive on the dark Ink surfaces. --field-accent falls back to
// --color-primary outside an attacker/defender panel.
//
// Fields always fill their container (block w-full). Callers size a field by
// wrapping it, and pass only non-conflicting extras through `className`
// (resize-y, font-mono, rounded-l-none, text-center, …) — never a different
// padding, font size, radius, or color, which would fight these utilities.
// Text color is inherited (preflight sets `color: inherit`), so a caller can
// dim a field by setting the color on it or on a parent.
const FIELD_LOOK_CLASS =
  'block w-full bg-slate border-b-2 border-b-field-underline enabled:hover:border-b-(--field-accent) focus:border-b-(--field-accent) focus:ring-2 focus:ring-(--field-accent)/30 focus:outline-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60'

export type FieldSize = 'sm' | 'md' | 'lg'

const FIELD_SIZE_CLASS: Record<FieldSize, string> = {
  // Inline modifier rows (boosts, weather/terrain, speed tiers).
  sm: 'h-6 rounded-sm rounded-b-none px-1.5 text-xs',
  // Default: panel fields, forms, search boxes.
  md: 'rounded rounded-b-none px-2 py-1.5 text-sm',
  // The Quick Calc hero input.
  lg: 'rounded-md rounded-b-none px-3.5 py-3 text-base md:text-lg',
}

// Room on the right for an end-aligned chevron (Typeahead, SelectField).
export const FIELD_CHEVRON_PADDING_CLASS: Record<FieldSize, string> = {
  sm: 'pr-5',
  md: 'pr-7',
  lg: 'pr-10',
}

export const FIELD_CHEVRON_CLASS: Record<FieldSize, string> = {
  sm: 'right-1 size-3',
  md: 'right-2 size-3.5',
  lg: 'right-3 size-5',
}

export const fieldClass = (size: FieldSize = 'md', extra?: string): string =>
  `${FIELD_LOOK_CLASS} ${FIELD_SIZE_CLASS[size]} ${extra ?? ''}`
