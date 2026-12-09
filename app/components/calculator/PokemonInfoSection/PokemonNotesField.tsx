import { TextAreaField } from '~/components/fields/TextAreaField'
import { usePokemonStats } from '~/hooks/calc/usePokemonStats'

export const PokemonNotesField = () => {
  const { notes, onNotesChange } = usePokemonStats()

  if (!onNotesChange) return null

  return (
    <div className="mb-3">
      <TextAreaField
        className="resize-y"
        label="Notes"
        placeholder="Notes..."
        rows={2}
        value={notes}
        onChange={onNotesChange}
      />
    </div>
  )
}
