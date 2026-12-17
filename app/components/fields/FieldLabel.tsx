interface Properties {
  children: React.ReactNode
  htmlFor?: string
}

// Caps, like the panel headings. Also used for small labels that stay
// visible (the stat point total).
export const FIELD_LABEL_CLASS =
  'text-text-muted mb-1 block text-xs font-semibold uppercase'

// Screen-reader-only: the fields show their label as the placeholder (and
// the typeaheads an icon) instead.
export const FieldLabel = ({ children, htmlFor }: Properties) => (
  <label className="sr-only" htmlFor={htmlFor}>
    {children}
  </label>
)
