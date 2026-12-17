interface Properties {
  children: React.ReactNode
  htmlFor?: string
}

// Caps, like the panel headings.
export const FIELD_LABEL_CLASS =
  'text-text-muted mb-1 block text-xs font-semibold uppercase'

export const FieldLabel = ({ children, htmlFor }: Properties) => (
  <label className={FIELD_LABEL_CLASS} htmlFor={htmlFor}>
    {children}
  </label>
)
