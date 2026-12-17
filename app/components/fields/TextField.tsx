import { useId, type ComponentProps, type ReactNode } from 'react'

import { FieldLabel } from '~/components/fields/FieldLabel'
import { fieldClass, type FieldSize } from '~/components/fields/fieldClasses'

type Properties = Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'size'
> & {
  value: string
  onChange: (value: string) => void
  label?: string
  size?: FieldSize
  // A small (20px) icon at the start of the input, as on Typeahead.
  icon?: ReactNode
}

export const TextField = ({
  value,
  onChange,
  className,
  label,
  size,
  icon,
  id,
  placeholder,
  type = 'text',
  ...rest
}: Properties) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  // The label is screen-reader-only, so it shows as the placeholder.
  const shownPlaceholder = label ?? placeholder

  return (
    <div className="relative">
      {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
      {icon && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1.5 flex size-5 -translate-y-1/2 items-center justify-center"
        >
          {icon}
        </span>
      )}
      <input
        {...rest}
        className={fieldClass(size, `${icon ? 'pl-8' : ''} ${className ?? ''}`)}
        id={inputId}
        placeholder={shownPlaceholder}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
