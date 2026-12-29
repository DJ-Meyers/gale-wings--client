import type { ReactNode } from 'react'

import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'

import { ChevronUpIcon } from '~/components/icons'
import { useSandboxStore } from '~/sandbox/store'

// The example calc in "How does it work?". Click it to open it in the calc.
// SHUFFLED_EXAMPLE_CALC has the same parts in a different order, and the api
// parser gives the same result for both.
const EXAMPLE_CALC = 'max atk lo kg sp vs veil 2/0 mfros'
const SHUFFLED_EXAMPLE_CALC = 'lo max atk sp kg vs mfros veil 2/0'

interface Cell {
  content: ReactNode
  className?: string
}

interface RowGroup {
  category: string
  rows: { key: string; cells: Cell[] }[]
}

// Each input here parses as the table says (api parser, with the 2x / double
// / doubled keywords and the Rage Fist count from data 4.5.0). When the parser
// changes, update the matching row.
const SPECIAL_CASES: {
  category: string
  rows: { inputs: string[]; result: string }[]
}[] = [
  {
    category: 'Multi-hit moves',
    rows: [
      { inputs: ['Icicle Spear 3 hits'], result: 'Icicle Spear, 3 hits' },
      { inputs: ['Scale Shot 2x'], result: 'Scale Shot, 2 hits' },
      { inputs: ['Pop Bomb 10'], result: 'Population Bomb, 10 hits' },
    ],
  },
  {
    category: 'Health-based moves',
    rows: [
      { inputs: ['Eruption'], result: 'Eruption, 150 BP (100% HP by default)' },
      {
        inputs: ['Spout 132/145', 'Spout 132/145 HP'],
        result: 'Water Spout at 132/145 HP (91%)',
      },
      { inputs: ['Dragon Energy 75%'], result: 'Dragon Energy at 75% HP' },
      { inputs: ['120 BP Eruption'], result: 'Eruption, 120 BP' },
    ],
  },
  {
    category: 'Doubling moves',
    rows: [
      { inputs: ['Stomping Tantrum 2x'], result: 'Stomping Tantrum, 150 BP' },
      { inputs: ['2x Round'], result: 'Round, 120 BP' },
      { inputs: ['Avalanche Doubled'], result: 'Avalanche, 120 BP' },
      { inputs: ['Double Lash Out'], result: 'Lash Out, 150 BP' },
      { inputs: ['Assurance 120BP'], result: 'Assurance, 120 BP' },
    ],
  },
  {
    category: 'Other',
    rows: [
      { inputs: ['LR3'], result: 'Last Respects, 3 allies fainted (200 BP)' },
      {
        inputs: ['Supreme Overlord 2'],
        result: 'Supreme Overlord, 2 allies fainted (×1.2 power)',
      },
      { inputs: ['Rage Fist 5'], result: 'Rage Fist, hit 5 times (300 BP)' },
    ],
  },
]

const SPECIAL_CASE_GROUPS: RowGroup[] = SPECIAL_CASES.map(
  ({ category, rows }) => ({
    category,
    rows: rows.map(({ inputs, result }) => ({
      key: inputs[0],
      cells: [
        {
          content: inputs.map((input, j) => (
            <div key={input}>
              {j > 0 && 'or '}
              <Code>{input}</Code>
            </div>
          )),
          className: 'whitespace-nowrap',
        },
        { content: result, className: 'text-text-dim' },
      ],
    })),
  }),
)

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="bg-slate rounded px-1 font-mono text-[0.85em] whitespace-nowrap">
      {children}
    </code>
  )
}

const Section = ({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) => (
  <section aria-labelledby={id} className="flex flex-col gap-3">
    <h2 id={id} className="text-xl font-bold">
      {title}
    </h2>
    <div className="text-text-dim flex flex-col gap-3 text-sm leading-relaxed">
      {children}
    </div>
  </section>
)

const TH = 'px-3 py-2 font-medium'
const TD = 'px-3 py-1.5 align-top'

const Table = ({
  headings,
  headingClass = {},
  children,
}: {
  headings: string[]
  headingClass?: Record<string, string>
  children: ReactNode
}) => (
  <div className="border-border bg-surface overflow-hidden rounded-lg border shadow-sm">
    <table className="w-full text-left text-sm">
      <thead className="border-border text-text-muted border-b text-xs uppercase">
        <tr>
          {headings.map((heading) => (
            <th
              key={heading}
              scope="col"
              className={`${TH} ${headingClass[heading] ?? ''}`}
            >
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
)

// From sm up, a category cell spans the rows of its group. On a narrow
// screen, the category is a full-width row above its group, so the other
// columns have more space. Only the last row of a group has a border, so the
// groups stay visible.
const GroupedRows = ({
  category,
  rows,
  isLast,
}: RowGroup & { isLast: boolean }) => (
  <>
    <tr className="sm:hidden">
      <th
        scope="rowgroup"
        colSpan={rows[0]?.cells.length}
        className="text-text px-3 pt-2.5 pb-0.5 font-medium"
      >
        {category}
      </th>
    </tr>
    {rows.map(({ key, cells }, i) => (
      <tr
        key={key}
        className={
          i === rows.length - 1
            ? 'border-border-light border-b last:border-b-0'
            : ''
        }
      >
        {i === 0 && (
          <th
            scope="rowgroup"
            rowSpan={rows.length}
            className={`text-text hidden font-medium sm:table-cell ${isLast ? '' : 'border-border-light border-b'} ${TD}`}
          >
            {category}
          </th>
        )}
        {cells.map((cell, j) => (
          <td key={j} className={`${cell.className ?? ''} ${TD}`}>
            {cell.content}
          </td>
        ))}
      </tr>
    ))}
  </>
)

// The first heading is the category column.
const GroupedTable = ({
  headings,
  groups,
}: {
  headings: string[]
  groups: RowGroup[]
}) => (
  <Table
    headings={headings}
    headingClass={{ [headings[0]]: 'hidden sm:table-cell' }}
  >
    {groups.map((group, i) => (
      <GroupedRows
        key={group.category}
        {...group}
        isLast={i === groups.length - 1}
      />
    ))}
  </Table>
)

// The resources for understanding the Quick Calc parser. The Alias Explorer is
// at /about/aliases.
const AboutPage = () => {
  const navigate = useNavigate()
  const setInput = useSandboxStore((s) => s.setInput)

  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8">
      {/* Same style as the back link on the Teams pages. */}
      <Link
        to="/"
        className="text-primary hover:text-primary-hover -mb-4 inline-flex items-center gap-1 self-start text-sm"
      >
        <ChevronUpIcon className="h-3.5 w-3.5 -rotate-90" />
        Calculator
      </Link>

      <Section id="how-it-works" title="How does it work?">
        <p>
          When you type into the calc input, Gale Wings parses your text into
          Pokémon, Stats, Moves, Items and Field Conditions and passes them
          into the open source{' '}
          <a
            href="https://calc.pokemonshowdown.com/"
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:text-primary-hover underline"
          >
            Pokémon Showdown calculator
          </a>{' '}
          to return results as quickly as you can type rather than working
          through a form with dozens of fields (most of which you will never
          need).
        </p>
        <p>
          Your input is <strong className="text-text">not</strong> being fed
          to a Large Language Model; it is passed to a custom parsing algorithm
          that has been refined with hundreds of test cases to map the way
          players actually talk about Pokémon calcs into all the info needed to
          run a calculation.
        </p>
      </Section>

      <Section id="aliases" title="Aliases">
        <p>
          The parser is able to match common shorthands to Pokémon, items,
          moves, and field conditions. For example{' '}
          <button
            type="button"
            title="Open in the calc"
            onClick={() => {
              setInput(EXAMPLE_CALC)
              void navigate({ to: '/' })
            }}
            className="hover:text-primary cursor-pointer"
          >
            <Code>{EXAMPLE_CALC}</Code>
          </button>{' '}
          resolves to an Adamant Kingambit with 32 Atk holding Life Orb using
          Sucker Punch against a 2 HP, 0 Def Froslass-Mega with Snow and Aurora
          Veil active. You can view all of the valid shorthands in the{' '}
          <Link
            to="/about/aliases"
            className="text-primary hover:text-primary-hover underline"
          >
            Alias Explorer
          </Link>
          .
        </p>
        <p>
          <strong className="text-text">Note:</strong> The order of your inputs
          doesn’t matter <em>except for</em>{' '}
          <Code>vs</Code> which divides attacker and defender. This means{' '}
          <Code>{SHUFFLED_EXAMPLE_CALC}</Code> will result in the same
          calculation parameters.
        </p>
      </Section>

      <Section id="defaults" title="Defaults">
        <p>
          Every Pokémon has a default nature and move. This is generally the
          most used nature and the most used STAB (Same Type Attack Bonus)
          move. For example, Heatran’s most commonly used move is Earth Power,
          but Heat Wave is its default move because it matches Heatran’s Fire
          type. You can often omit an attack entirely and get the move you’re
          looking for based on defaults. For example <Code>drago</Code> will
          match Regidrago and assign its default move Dragon Energy. These
          defaults can always be explicitly overridden by including them in
          the input.
        </p>
      </Section>

      <Section id="special-cases" title="Special Cases & Modifiers">
        <p>
          Some moves or abilities have variable effects that cannot be
          automatically inferred, such as multi-hit moves or unique moves like
          Last Respects. Generally these cases have been accounted for and have
          custom parsing logic, as well as toggles to adjust their power.
        </p>
        <GroupedTable
          headings={['Category', 'Input', 'Result']}
          groups={SPECIAL_CASE_GROUPS}
        />
      </Section>
    </div>
  )
}

export const Route = createFileRoute('/about/')({
  component: AboutPage,
})
