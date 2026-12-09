import { SelectField } from '~/components/fields/SelectField'

interface Properties<T extends string> {
  label: string
  options: readonly T[]
  value: T | undefined
  onChange: (value: T | undefined) => void
}

export const FieldConditionSelect = <T extends string>({
  label,
  options,
  value,
  onChange,
}: Properties<T>) => {
  const handleChange = (next: string) =>
    onChange((next || undefined) as T | undefined)

  return (
    <label className="flex items-center gap-1.5">
      <span className="text-text-dim text-[0.7rem] font-semibold">{label}</span>
      <SelectField size="sm" value={value ?? ''} onChange={handleChange}>
        <option value="">(none)</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </SelectField>
    </label>
  )
}
