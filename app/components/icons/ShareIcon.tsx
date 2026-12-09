// Box with an up arrow (the iOS / web share glyph). Drawn inside the 4..20
// area of the 24-unit box, the same extent as CopyIcon, so the two chips
// read with the same inner padding side by side.
export const ShareIcon = ({ className }: { className?: string }) => (
  <svg
    className={className ?? 'h-4 w-4'}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d="M8.5 10H7a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 17 10h-1.5" />
    <path d="M12 14V4" />
    <path d="M8.5 7.5 12 4l3.5 3.5" />
  </svg>
)
