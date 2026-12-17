import { TextAreaField } from '~/components/fields/TextAreaField'
import { TextField } from '~/components/fields/TextField'

import { SectionHeading } from './SectionHeading'
import type { PokemonEditorFormApi } from './usePokemonEditorForm'

interface IdentitySectionProps {
  form: PokemonEditorFormApi
}

export const IdentitySection = ({ form }: IdentitySectionProps) => (
  <section className="px-4 pt-3 pb-4">
    <SectionHeading>Details</SectionHeading>
    {/* The labels are hidden, so a gap keeps the fields apart. */}
    <div className="flex flex-col gap-3">
      <form.Field name="name">
        {(field) => (
          <TextField
            label="Name"
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="notes">
        {(field) => (
          <TextAreaField
            className="resize-y"
            label="Notes"
            rows={2}
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
    </div>
  </section>
)
