interface Properties {
  children: React.ReactNode
  htmlFor?: string
}

export const FIELD_LABEL_CLASS =
  'text-text-muted mb-1 block text-xs font-semibold'

export const FieldLabel = ({ children, htmlFor }: Properties) => (
  <label className={FIELD_LABEL_CLASS} htmlFor={htmlFor}>
    {children}
  </label>
)
