import { TextField } from '~/components/fields/TextField'
import { usePokemonStats } from '~/hooks/calc/usePokemonStats'

export const PokemonNameField = () => {
  const { name, onNameChange } = usePokemonStats()

  if (!onNameChange) return null

  return (
    <div className="min-w-0 flex-1">
      <TextField
        label="Name"
        value={name}
        onChange={onNameChange}
      />
    </div>
  )
}
