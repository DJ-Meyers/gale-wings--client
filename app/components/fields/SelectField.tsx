import { useId, type ComponentProps } from 'react'

import { FieldLabel } from '~/components/fields/FieldLabel'
import {
  FIELD_CHEVRON_CLASS,
  FIELD_CHEVRON_PADDING_CLASS,
  fieldClass,
  type FieldSize,
} from '~/components/fields/fieldClasses'
import { ChevronDownIcon } from '~/components/icons'

type Properties = Omit<
  ComponentProps<'select'>,
  'value' | 'onChange' | 'size'
> & {
  value: string | number
  onChange: (value: string) => void
  label?: string
  size?: FieldSize
}

// Native <select> in the shared field look. The native arrow is hidden
// (appearance-none) in favor of the same chevron the Typeahead draws. The
// chevron ignores pointer events, so a click on it reaches the select and
// opens it; the select itself carries the pointer cursor. Unlike the
// Typeahead, the chevron does not flip while open: a native select exposes no
// open state, and the OS menu (macOS especially) covers the field anyway.
export const SelectField = ({
  value,
  onChange,
  className,
  label,
  size = 'md',
  id,
  children,
  ...rest
}: Properties) => {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <div>
      {label && <FieldLabel htmlFor={selectId}>{label}</FieldLabel>}
      <div className="relative">
        <select
          {...rest}
          className={fieldClass(
            size,
            `cursor-pointer appearance-none ${FIELD_CHEVRON_PADDING_CLASS[size]} ${className ?? ''}`,
          )}
          id={selectId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {children}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          className={`text-text-muted pointer-events-none absolute top-1/2 -translate-y-1/2 ${FIELD_CHEVRON_CLASS[size]}`}
        />
      </div>
    </div>
  )
}
