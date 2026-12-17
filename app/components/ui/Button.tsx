import type { ButtonHTMLAttributes, ComponentType, SVGProps } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger'
type ButtonSize = 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ComponentType<SVGProps<SVGSVGElement>>
}

// Mono buttons ("M1" on /design). Primary (Create, Save, Edit) is a solid fill
// in the primary color: light on the dark theme, near-black on the light theme.
// Danger (Delete, Remove) is a red outline with red text; red is only for
// destructive actions and errors. Every variant has a 1px border (transparent
// for tertiary), so all variants have the same height. Hover changes only the
// fill or the text color: no lift. Exported for links styled as buttons
// (TeamPokemonCard's Edit).
export const buttonVariantClasses: Record<ButtonVariant, string> = {
  primary:
    'border border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover disabled:opacity-50 disabled:hover:border-primary disabled:hover:bg-primary',
  secondary:
    'border border-border bg-transparent text-text-dim hover:text-text disabled:opacity-50 disabled:hover:text-text-dim',
  tertiary:
    'border border-transparent bg-transparent text-text-muted hover:text-text disabled:opacity-50 disabled:hover:text-text-muted',
  danger:
    'border border-red/60 bg-transparent text-button-danger-text hover:bg-red/10 disabled:opacity-50 disabled:hover:bg-transparent',
}

// Fixed heights: md is 34px, the height of an md field (fields/fieldClasses.ts),
// so a button next to a field lines up. Icon-only buttons are square.
const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-7 px-3 text-xs',
  md: 'h-8.5 px-4 text-sm',
}

const iconSizeClasses: Record<ButtonSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  className = '',
  children,
  ...props
}: ButtonProps) => (
  <button
    className={`inline-flex cursor-pointer items-center justify-center rounded disabled:cursor-not-allowed ${buttonVariantClasses[variant]} ${sizeClasses[size]} ${children ? '' : size === 'sm' ? '!p-1.5' : '!p-2'} ${className}`.trim()}
    {...props}
  >
    {Icon && children ? (
      <span className="inline-flex items-center gap-1 leading-none">
        <Icon className={iconSizeClasses[size]} />
        {children}
      </span>
    ) : Icon ? (
      <Icon className={iconSizeClasses[size]} />
    ) : (
      children
    )}
  </button>
)
