import { AttributesSection } from './AttributesSection'
import { IdentitySection } from './IdentitySection'
import { MovesSection } from './MovesSection'
import { StatPointsSection } from './StatPointsSection'
import type { PokemonEditorFormApi } from './usePokemonEditorForm'

export {
  usePokemonEditorForm,
  type PokemonEditorFormApi,
  type PokemonEditorFormValues,
} from './usePokemonEditorForm'

interface PokemonEditorFormProps {
  form: PokemonEditorFormApi
}

// Same panel look as the sandbox panels on `/`. No overflow-hidden: the
// Typeahead lists (Move, Item, …) open below their field and must be free to
// extend past the panel's bottom edge.
export const PokemonEditorForm = ({ form }: PokemonEditorFormProps) => (
  <div className="border-border divide-border to-surface flex flex-col divide-y rounded-lg border bg-gradient-to-b from-[color-mix(in_srgb,var(--color-white)_4%,var(--color-surface))] shadow-md">
    <AttributesSection form={form} />
    <MovesSection form={form} />
    <StatPointsSection form={form} />
    <IdentitySection form={form} />
  </div>
)
