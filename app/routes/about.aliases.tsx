import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'

import { AliasSearch } from '~/components/aliases/AliasSearch'
import { ParsePreview } from '~/components/aliases/ParsePreview'
import { ParserGuide } from '~/components/aliases/ParserGuide'
import { TextField } from '~/components/fields/TextField'
import { ChevronUpIcon, SearchIcon } from '~/components/icons'

// The Alias Explorer query lives in the URL (?q=MZardY), so a lookup can be
// shared.
const searchSchema = z.object({
  q: z.string().optional().catch(undefined),
})

const EXPLORER_ID = 'alias-explorer'

const SectionHeading = ({
  id,
  title,
  text,
}: {
  id?: string
  title: string
  text: string
}) => (
  <div>
    <h2 id={id} className="scroll-mt-4 text-xl font-bold">
      {title}
    </h2>
    <p className="text-text-muted text-sm">{text}</p>
  </div>
)

// The Alias Explorer, with the shorthand guide. The /about page links here.
const AliasExplorerPage = () => {
  const { q = '' } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const setQuery = (value: string) =>
    void navigate({
      search: { q: value || undefined },
      replace: true,
      resetScroll: false,
    })

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8">
      <Link
        to="/about"
        className="text-primary hover:text-primary-hover -mb-4 inline-flex items-center gap-1 self-start text-sm"
      >
        <ChevronUpIcon className="h-3.5 w-3.5 -rotate-90" />
        About
      </Link>

      <section aria-labelledby={EXPLORER_ID} className="flex flex-col gap-3">
        <SectionHeading
          id={EXPLORER_ID}
          title="Alias Explorer"
          text="Find the aliases of a Pokémon, move, item, or condition. Type an alias or a full calc to see what it can match and how the calc reads it."
        />
        <TextField
          label="Name, alias, or calc input"
          icon={<SearchIcon className="text-text-dim size-4" />}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          value={q}
          onChange={setQuery}
        />
        <ParsePreview query={q} />
        <AliasSearch query={q} />
      </section>

      <ParserGuide
        onTry={(input) => {
          setQuery(input)
          document
            .getElementById(EXPLORER_ID)
            ?.scrollIntoView({ behavior: 'smooth' })
        }}
      />
    </div>
  )
}

export const Route = createFileRoute('/about/aliases')({
  validateSearch: searchSchema,
  component: AliasExplorerPage,
})
