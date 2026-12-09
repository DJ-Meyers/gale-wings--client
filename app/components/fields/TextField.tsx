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
  type = 'text',
  ...rest
}: Properties) => {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div>
      {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
      <input
        {...rest}
        className={fieldClass(size, className)}
        id={inputId}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
