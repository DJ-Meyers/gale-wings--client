import lunatoneIcon from '~/assets/lunatone.png'
import solrockIcon from '~/assets/solrock.png'
import { useTheme } from '~/hooks/useTheme'

export const ThemeToggle = () => {
  const { mode, toggleMode } = useTheme()
  const isDark = mode === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'


  return (
    <button
      aria-label={label}
      className="bg-surface hover:bg-surface-hover text-text inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm transition-colors"
      title={label}
      type="button"
      onClick={toggleMode}
    >
      <img
        alt=""
        aria-hidden="true"
        className="h-5 w-5 object-contain"
        src={isDark ? solrockIcon : lunatoneIcon}
      />
    </button>
  )
}
