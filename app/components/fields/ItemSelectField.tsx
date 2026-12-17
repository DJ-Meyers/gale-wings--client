import { itemAliases } from '@dj-meyers/gale-wings/aliases'

import { ItemFieldIcon } from '~/components/fields/FieldIcons'
import { Typeahead } from '~/components/fields/Typeahead'
import { useListItems } from '~/hooks/api/data'

interface Properties {
  value: string
  onChange: (item: string) => void
  compact?: boolean
}

export const ItemSelectField = ({
  value,
  onChange,
  compact,
}: Properties) => {
  const { items } = useListItems()
  return (
    <Typeahead
      aliases={itemAliases}
      allowEmpty
      compact={compact}
      emptyLabel="(none)"
      icon={<ItemFieldIcon item={value} />}
      label="Item"
      options={items ?? []}
      value={value}
      onChange={onChange}
    />
  )
}
