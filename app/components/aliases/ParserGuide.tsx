import type { ReactNode } from 'react'

// Every example here comes from the API parser tests
// (api/packages/server/src/parser/parser.test.ts), so each one parses as the
// note says. When the parser changes, update the matching example.

interface Example {
  input: string
  note: string
}

interface GuideSection {
  id: string
  title: string
  body: ReactNode
  examples: Example[]
}

const Code = ({ children }: { children: ReactNode }) => (
  <code className="bg-slate rounded px-1 font-mono text-[0.85em]">
    {children}
  </code>
)

const SECTIONS: GuideSection[] = [
  {
    id: 'megas',
    title: 'Megas',
    body: (
      <>
        <p>
          Put <Code>M</Code> or <Code>Mega</Code> before or after the name or
          one of its aliases. Spaces and dashes are optional. The calc adds the
          Mega Stone. A different item on a Mega gives an error, and the calc
          removes that item.
        </p>
        <p>
          For two Megas of one species, add the <Code>X</Code>,{' '}
          <Code>Y</Code>, or <Code>Z</Code> marker at the end or at the start.
          With no marker, Charizard and Raichu go to their Y Mega. For a species
          with a plain Mega and a Z Mega (Lucario, Absol, Garchomp), no marker
          means the plain Mega.
        </p>
        <p>
          A species alias keeps its meaning: <Code>Glimm</Code> is Glimmora, and{' '}
          <Code>Glimm Mega</Code> is Glimmora-Mega.
        </p>
      </>
    ),
    examples: [
      { input: 'MDrampa', note: 'Drampa-Mega' },
      { input: 'Mega Drampa', note: 'Drampa-Mega' },
      { input: 'DrampaM', note: 'Drampa-Mega' },
      { input: 'ZardX', note: 'Charizard-Mega-X' },
      { input: 'YZard', note: 'Charizard-Mega-Y (marker first)' },
      { input: 'Mega Charizard', note: 'Charizard-Mega-Y (default)' },
      { input: 'Xchu', note: 'Raichu-Mega-X' },
      { input: 'MLucario', note: 'Lucario-Mega (plain)' },
      { input: 'LucarioZ', note: 'Lucario-Mega-Z' },
      { input: 'Glimm Mega', note: 'Glimmora-Mega' },
      { input: 'Drampa-Mega Sitrus Berry', note: 'Error: not the stone' },
    ],
  },
  {
    id: 'weather',
    title: 'Weather',
    body: (
      <>
        <p>
          Write the weather as one word: <Code>sun</Code>, <Code>rain</Code>,{' '}
          <Code>sand</Code>, or <Code>snow</Code>. The calc also reads{' '}
          <Code>sunny</Code>, <Code>rainy</Code>, <Code>sandstorm</Code>, and{' '}
          <Code>hail</Code> (as Snow). “in rain” and “(in rain)” also work.
        </p>
        <p>
          Drought, Drizzle, Sand Stream, and Snow Warning set their weather when
          the input has no weather word.
        </p>
      </>
    ),
    examples: [
      { input: 'Garchomp Earthquake in rain', note: 'Rain' },
      { input: 'hail Garchomp', note: 'Snow' },
      { input: 'Drought Torkoal', note: 'Sun, from the ability' },
      {
        input: 'Max Atk glasses KG SP vs Veil MFross sun',
        note: 'Sun on a full calc',
      },
    ],
  },
  {
    id: 'terrain',
    title: 'Terrain',
    body: (
      <>
        <p>
          Write the two words (<Code>psychic terrain</Code>) or a short form:{' '}
          <Code>PTerrain</Code>, <Code>PsychicT</Code>, or <Code>PTerr</Code>.
          Electric, Grassy, and Misty use the same pattern with E, G, and M.
        </p>
        <p>
          One word alone, such as <Code>psychic</Code>, does not set a terrain.
          The calc reads it as a type or a move. The Surge abilities set their
          terrain when the input has no terrain.
        </p>
      </>
    ),
    examples: [
      { input: 'grassy terrain Hatterene', note: 'Grassy Terrain' },
      { input: 'ETerr Garchomp', note: 'Electric Terrain' },
      { input: 'psychic Gardevoir', note: 'The move Psychic, no terrain' },
      {
        input: '32+ Hatt PTerr EForce vs FG Venu-M',
        note: 'Psychic Terrain on a full calc',
      },
    ],
  },
  {
    id: 'sides',
    title: 'Screens and side conditions',
    body: (
      <>
        <p>
          The calc puts each condition on the side where it has an effect,
          wherever you write it. Helping Hand (<Code>HH</Code>) goes on the
          attacker. Reflect (<Code>Ref</Code>), Light Screen (<Code>LS</Code>,{' '}
          <Code>Screen</Code>), Aurora Veil (<Code>Veil</Code>,{' '}
          <Code>AVeil</Code>), and Friend Guard (<Code>FG</Code>) go on the
          defender. <Code>Gravity</Code> is for the full field.
        </p>
        <p>
          Tailwind (<Code>TW</Code>) is different: it goes on the side of the{' '}
          <Code>vs</Code> where you write it.
        </p>
      </>
    ),
    examples: [
      { input: 'HH Garchomp Earthquake', note: 'Helping Hand' },
      { input: 'Veil Hatterene', note: 'Aurora Veil' },
      { input: 'LS Hatterene', note: 'Light Screen' },
      { input: 'Garchomp vs TW Incineroar', note: 'Tailwind on the defender' },
      { input: 'Gravity Garchomp', note: 'Gravity' },
    ],
  },
  {
    id: 'stats',
    title: 'Stat points and boosts',
    body: (
      <>
        <p>
          A number is stat points (0 to 32). <Code>32+ Atk</Code> also gives a
          nature that boosts Attack. A bare <Code>32+</Code> or{' '}
          <Code>Max</Code> takes its stat from the move. On the defender,{' '}
          <Code>32/14</Code> is HP / Def, or HP / SpD for a special move.
        </p>
        <p>
          <Code>+2</Code> and <Code>-1 Atk</Code> are stat boosts. A number more
          than 32 decreases to 32, and the calc tells you. HP can be a percent (
          <Code>85%</Code>) or a fraction (<Code>165/177</Code>).
        </p>
      </>
    ),
    examples: [
      { input: '32+ Basc LR3 vs 24/14 ZardY', note: 'SP, nature, HP/Def' },
      { input: '+2 Gardevoir Moonblast', note: '+2 SpA, from the move' },
      { input: '-1 Atk Garchomp Earthquake', note: '-1 Atk' },
      { input: 'Garchomp 85%', note: 'HP 85%' },
      { input: 'Timid Max SpA Gardevoir', note: '32 SpA, Timid' },
    ],
  },
  {
    id: 'other',
    title: 'Other modifiers',
    body: (
      <p>
        Status words (<Code>burned</Code>, <Code>brn</Code>, <Code>para</Code>,{' '}
        <Code>toxic</Code>, and more), <Code>crit</Code>, and{' '}
        <Code>single target</Code> go anywhere on their side. A base power is
        written as <Code>150BP</Code>. Hit counts are <Code>5 hits</Code>,{' '}
        <Code>x5</Code>, or a number after the move. Supreme Overlord and Last
        Respects take the number of fainted allies (<Code>3 fainted</Code>).
        A number then a stat is stat points, so{' '}
        <Code>Supreme Overlord 3 Atk</Code> means 3 Atk stat points.
      </p>
    ),
    examples: [
      { input: 'crit Garchomp Earthquake', note: 'Critical hit' },
      { input: 'burned Garchomp', note: 'Burned' },
      { input: 'single target Charizard Heat Wave', note: 'No spread penalty' },
      { input: '-1 32 Atk Maus PopBomb 10', note: '10 hits' },
      { input: 'x5 Garchomp Scale Shot', note: '5 hits' },
      { input: 'Supreme Overlord 3 Kingambit', note: '3 allies fainted' },
      { input: '150BP Garchomp', note: 'Base power 150' },
    ],
  },
]

export const ParserGuide = ({
  onTry,
}: {
  onTry: (input: string) => void
}) => (
  <section aria-labelledby="parser-guide" className="flex flex-col gap-3">
    <div>
      <h2 id="parser-guide" className="text-xl font-bold">
        How the calc reads shorthand
      </h2>
      <p className="text-text-muted text-sm">
        Click an example to see how the parser reads it. When the input does
        not give the move, nature, or ability, the calc uses the usual set for
        that Pokémon.
      </p>
    </div>
    <nav aria-label="Guide sections" className="flex flex-wrap gap-1.5">
      {SECTIONS.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="border-border text-text-muted hover:text-text rounded-full border px-2.5 py-0.5 text-xs"
        >
          {section.title}
        </a>
      ))}
    </nav>
    <div className="grid gap-3 md:grid-cols-2">
      {SECTIONS.map((section) => (
        <article
          key={section.id}
          id={section.id}
          className="border-border bg-surface flex scroll-mt-4 flex-col gap-2 rounded border p-3"
        >
          <h3 className="font-semibold">{section.title}</h3>
          <div className="text-text-dim flex flex-col gap-2 text-sm leading-relaxed">
            {section.body}
          </div>
          <ul className="flex flex-col gap-1 pt-1">
            {section.examples.map((example) => (
              <li key={example.input}>
                <button
                  type="button"
                  onClick={() => onTry(example.input)}
                  className="hover:bg-slate group flex w-full cursor-pointer items-baseline justify-between gap-3 rounded px-1.5 py-0.5 text-left"
                >
                  <span className="text-text font-mono text-xs group-hover:underline">
                    {example.input}
                  </span>
                  <span className="text-text-muted shrink-0 text-xs">
                    {example.note}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  </section>
)
