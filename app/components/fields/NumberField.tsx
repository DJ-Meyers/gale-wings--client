import type { ComponentProps } from 'react'

import { fieldClass, type FieldSize } from '~/components/fields/fieldClasses'

type Properties = Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'size' | 'type'
> & {
  value: number
  onChange: (value: number) => void
  size?: FieldSize
}

export const NumberField = ({
  value,
  onChange,
  className,
  size,
  ...rest
}: Properties) => (
  <input
    {...rest}
    className={fieldClass(size, className)}
    type="number"
    value={value}
    onChange={(e) => onChange(Number(e.target.value))}
  />
)
