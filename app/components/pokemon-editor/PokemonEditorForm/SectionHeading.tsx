interface SectionHeadingProps {
  children: React.ReactNode
}

export const SectionHeading = ({ children }: SectionHeadingProps) => (
  <h2 className="text-text-heading mb-2 text-xs font-bold tracking-wider uppercase">
    {children}
  </h2>
)
