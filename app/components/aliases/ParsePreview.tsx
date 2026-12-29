import type { ParsedPokemon } from '@dj-meyers/gale-wings/types'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '~/components/ui/Button'
import { useParseVs } from '~/hooks/api/data'
import { useDebouncedValue } from '~/hooks/useDebouncedValue'
import { useSandboxStore } from '~/sandbox/store'

const PARSE_DEBOUNCE_MS = 300

const STAT_LABEL: Record<string, string> = {
  hp: 'HP',
  atk: 'Atk',
  def: 'Def',
  spa: 'SpA',
  spd: 'SpD',
  spe: 'Spe',
}

const STATUS_LABEL: Record<string, string> = {
  brn: 'Burned',
  par: 'Paralyzed',
  psn: 'Poisoned',
  tox: 'Badly poisoned',
  frz: 'Frozen',
  slp: 'Asleep',
}

// "isHelpingHand" → "Helping Hand"
const humanizeFlag = (key: string): string =>
  key.replace(/^is/, '').replace(/([a-z])([A-Z])/g, '$1 $2')

const signed = (n: number): string => (n > 0 ? `+${n}` : `${n}`)

type Row = readonly [label: string, value: string]

const pokemonRows = (pokemon: ParsedPokemon): Row[] => {
  const rows: Row[] = []
  if (pokemon.species) rows.push(['Species', pokemon.species])
  if (pokemon.item) rows.push(['Item', pokemon.item])
  if (pokemon.ability) rows.push(['Ability', pokemon.ability])
  if (pokemon.move) rows.push(['Move', pokemon.move])
  if (pokemon.nature) rows.push(['Nature', pokemon.nature])
  const statPoints = Object.entries(pokemon.statPoints ?? {}).filter(
    ([, sp]) => sp,
  )
  if (statPoints.length > 0) {
    rows.push([
      'Stat points',
      statPoints.map(([stat, sp]) => `${sp} ${STAT_LABEL[stat]}`).join(' / '),
    ])
  }
  const boosts = Object.entries(pokemon.boosts ?? {}).filter(([, n]) => n)
  if (boosts.length > 0) {
    rows.push([
      'Boosts',
      boosts.map(([stat, n]) => `${signed(n!)} ${STAT_LABEL[stat]}`).join(', '),
    ])
  }
  if (pokemon.status) rows.push(['Status', STATUS_LABEL[pokemon.status]])
  if (pokemon.currentHp !== undefined && pokemon.maxHp !== undefined) {
    rows.push(['HP', `${pokemon.currentHp}/${pokemon.maxHp}`])
  } else if (pokemon.hpPercent !== undefined) {
    rows.push(['HP', `${Math.round(pokemon.hpPercent)}%`])
  }
  if (pokemon.isCrit) rows.push(['Crit', 'Yes'])
  if (pokemon.isSingleTarget) rows.push(['Single target', 'Yes'])
  if (pokemon.basePowerOverride) {
    rows.push(['Base power', `${pokemon.basePowerOverride}`])
  }
  if (pokemon.hits) rows.push(['Hits', `${pokemon.hits}`])
  if (pokemon.alliesFainted) {
    rows.push(['Allies fainted', `${pokemon.alliesFainted}`])
  }
  return rows
}

const fieldRows = (
  fieldConditions: ParsedPokemon['fieldConditions'] = {},
): Row[] => {
  const rows: Row[] = []
  const { weather, terrain, attackerSide, defenderSide, ...rest } =
    fieldConditions as Record<string, unknown> & {
      weather?: string
      terrain?: string
      attackerSide?: Record<string, unknown>
      defenderSide?: Record<string, unknown>
    }
  if (weather) rows.push(['Weather', weather])
  if (terrain) rows.push(['Terrain', `${terrain} Terrain`])
  const flags = (side: Record<string, unknown> = {}) =>
    Object.entries(side)
      .filter(([key, on]) => on === true && key.startsWith('is'))
      .map(([key]) => humanizeFlag(key))
  const field = flags(rest)
  if (field.length > 0) rows.push(['Field', field.join(', ')])
  const attacker = flags(attackerSide)
  if (attacker.length > 0) rows.push(['Attacker side', attacker.join(', ')])
  const defender = flags(defenderSide)
  if (defender.length > 0) rows.push(['Defender side', defender.join(', ')])
  return rows
}

const RowList = ({ title, rows }: { title: string; rows: Row[] }) => (
  <div className="flex min-w-0 flex-col gap-1">
    <h3 className="text-text-faint text-[10px] font-semibold tracking-wide uppercase">
      {title}
    </h3>
    {rows.length === 0 ? (
      <p className="text-text-faint text-sm">Nothing</p>
    ) : (
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-text-muted">{label}</dt>
            <dd className="text-text font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    )}
  </div>
)

/**
 * Sends the query to the live calc parser (`parser.parseVs`) and shows what
 * it resolved. This is the authority for "what does this alias mean": the
 * alias lists under it are only the data that the parser reads.
 */
export const ParsePreview = ({ query }: { query: string }) => {
  const debounced = useDebouncedValue(query.trim(), PARSE_DEBOUNCE_MS)
  const { parseVs, parseVsError, isParseVsPending } = useParseVs(debounced)
  const setInput = useSandboxStore((s) => s.setInput)
  const navigate = useNavigate()

  if (!debounced) return null

  const hasDefender = /\svs\.?\s/i.test(debounced)
  const errors = parseVs
    ? [...parseVs.attacker.errors, ...parseVs.defender.errors]
    : []
  const unmatched = errors.flatMap((e) =>
    e.kind === 'unmatched' ? [e.token] : [],
  )
  // Schema errors explain a rejected value, such as the wrong Mega Stone.
  const schemaMessages = errors.flatMap((e) =>
    e.kind === 'schema' ? [e.message] : [],
  )

  return (
    <section
      aria-label="Calc parser preview"
      className="border-border bg-surface flex flex-col gap-3 rounded border p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">
          The calc reads{' '}
          <span className="bg-slate rounded px-1 font-mono">{debounced}</span>{' '}
          as
        </h2>
        <Button
          size="sm"
          variant="secondary"
          className="shrink-0 whitespace-nowrap"
          onClick={() => {
            setInput(debounced)
            void navigate({ to: '/' })
          }}
        >
          Open in calc
        </Button>
      </div>

      {parseVsError && (
        <p className="text-sm text-red-600">
          The parser is not available: {parseVsError.message}
        </p>
      )}
      {!parseVs && !parseVsError && isParseVsPending && (
        <p className="text-text-faint text-sm">Parsing…</p>
      )}

      {parseVs && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <RowList
              title={hasDefender ? 'Attacker' : 'Pokémon'}
              rows={pokemonRows(parseVs.attacker.pokemon)}
            />
            {hasDefender && (
              <RowList
                title="Defender"
                rows={pokemonRows(parseVs.defender.pokemon)}
              />
            )}
            <RowList
              title="Conditions"
              rows={fieldRows(parseVs.fieldConditions)}
            />
          </div>
          {schemaMessages.map((message) => (
            <p key={message} className="text-button-danger-text text-sm">
              {message}
            </p>
          ))}
          {unmatched.length > 0 && (
            <p className="text-sm">
              <span className="text-text-muted">Not recognized: </span>
              {unmatched.map((token) => (
                <span
                  key={token}
                  className="bg-red/10 text-button-danger-text mr-1 rounded px-1 font-mono text-xs"
                >
                  {token}
                </span>
              ))}
            </p>
          )}
        </>
      )}
    </section>
  )
}
