import { useId, type ComponentProps } from 'react'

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
}

export const TextField = ({
  value,
  onChange,
  className,
  label,
  size,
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
    <div>
      {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
      <input
        {...rest}
        className={fieldClass(size, className)}
        id={inputId}
        placeholder={shownPlaceholder}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
