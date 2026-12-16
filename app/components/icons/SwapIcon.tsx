import { ACTION_CHIP_HOVER_CLASS } from './IconChip'

// The action-chip gray, the same as the calc panel's share and copy buttons.
// Put it in a `group` button for the hover state.
export const SwapIcon = () => (
  <span
    className={`mx-[0.1em] inline-flex items-center justify-center rounded-sm align-[-0.15em] text-white ${ACTION_CHIP_HOVER_CLASS}`}
    style={{
      backgroundColor: 'var(--color-action-chip)',
      width: '1.25em',
      height: '1.25em',
    }}
    title="Swap"
  >
    <svg
      className="h-[1em] w-[1em]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M4 8h16" />
      <path d="M16 4l4 4-4 4" />
      <path d="M20 16H4" />
      <path d="M8 12l-4 4 4 4" />
    </svg>
  </span>
)
