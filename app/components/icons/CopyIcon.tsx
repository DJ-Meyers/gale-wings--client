// Drawn inside the 4..20 area of the 24-unit box, the same extent as
// SwapIcon's arrows, so the two read with the same inner padding in a chip.
export const CopyIcon = ({ className }: { className?: string }) => (
  <svg
    className={className ?? 'h-4 w-4'}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <rect height="11" rx="1.5" width="11" x="9" y="9" />
    <path d="M5.5 15C4.7 15 4 14.3 4 13.5v-8C4 4.7 4.7 4 5.5 4h8c.8 0 1.5.7 1.5 1.5" />
  </svg>
)
