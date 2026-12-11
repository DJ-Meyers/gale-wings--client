import type { FieldSize } from '~/components/fields/fieldClasses'
import { SelectField } from '~/components/fields/SelectField'

// TODO: swap for `statBoostValueSchema` from @dj-meyers/gale-wings/schemas
// once it lands as a public export; derive the array from its bounds.
// Highest first: +6 at the top of the menu, -6 at the bottom.
const BOOST_VALUES = [6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6]

interface Properties {
  value: number
  onChange: (value: number) => void
  className?: string
  // 'sm' for the inline modifier rows; 'md' beside a panel field.
  size?: FieldSize
  // The label for 0. '+0' makes a standalone select read as a boost.
  zeroLabel?: string
  dense?: boolean
  'aria-label'?: string
}

export const BoostSelectField = ({
  value,
  onChange,
  className,
  size = 'sm',
  zeroLabel = '--',
  dense = false,
  'aria-label': ariaLabel,
}: Properties) => (
  <SelectField
    aria-label={ariaLabel}
    dense={dense}
    className={className}
    size={size}
    value={value}
    onChange={(v) => onChange(Number(v))}
  >
    {BOOST_VALUES.map((v) => (
      <option key={v} value={v}>
        {v > 0 ? `+${v}` : v === 0 ? zeroLabel : String(v)}
      </option>
    ))}
  </SelectField>
)
