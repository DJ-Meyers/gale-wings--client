import { useId, type ComponentProps } from 'react'

import { FieldLabel } from '~/components/fields/FieldLabel'
import { fieldClass, type FieldSize } from '~/components/fields/fieldClasses'

type Properties = Omit<ComponentProps<'textarea'>, 'value' | 'onChange'> & {
  value: string
  onChange: (value: string) => void
  label?: string
  size?: FieldSize
}

export const TextAreaField = ({
  value,
  onChange,
  className,
  label,
  size,
  id,
  ...rest
}: Properties) => {
  const generatedId = useId()
  const textareaId = id ?? generatedId

  return (
    <div>
      {label && <FieldLabel htmlFor={textareaId}>{label}</FieldLabel>}
      <textarea
        {...rest}
        className={fieldClass(size, className)}
        id={textareaId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
