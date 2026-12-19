import type { VsParseResult } from '~/hooks/api/data'
import { seedParseVs } from '~/trpc/cache/parser'

import { DEFAULT_SANDBOX_INPUT, DEMO_CALC } from './defaults'

// parser.parseVs results for the two calcs every first visit shows: the
// default calc and the Quick Calc demo calc. Seeding them at boot saves two
// requests per visit (one for the default, one when the demo stops typing)
// and lets the demo work with the API slow or down.
//
// Captured from the API parser (data package 4.3.x, Regulation M-D). The API
// pins the same two parses and their damage in
// packages/server/src/parser/client-seeded-parses.test.ts, so a parser change
// for either input fails there first; recapture both copies together.
// seededParses.test.ts checks that the default parse still matches
// makeDefaultSandboxState().
export const DEFAULT_SANDBOX_PARSE = {
  attacker: {
    pokemon: {
      statPoints: { atk: 32 },
      nature: 'Jolly',
      item: 'Sharp Beak',
      species: 'Talonflame',
      move: 'Dual Wingbeat',
      ability: 'Gale Wings',
    },
    errors: [],
  },
  defender: {
    pokemon: {
      statPoints: { hp: 2, def: 0 },
      species: 'Whimsicott',
      move: 'Moonblast',
      nature: 'Timid',
      ability: 'Prankster',
    },
    errors: [],
  },
  fieldConditions: {},
} satisfies VsParseResult

export const DEMO_CALC_PARSE = {
  attacker: {
    pokemon: {
      species: 'Excadrill',
      move: 'Earthquake',
      statPoints: { atk: 32 },
      nature: 'Adamant',
      boosts: { atk: -1 },
      ability: 'Sand Rush',
    },
    errors: [],
  },
  defender: {
    pokemon: {
      statPoints: { hp: 32 },
      fieldConditions: { terrain: 'Grassy' },
      item: 'Shuca Berry',
      species: 'Heatran',
      move: 'Heat Wave',
      nature: 'Modest',
      ability: 'Flash Fire',
    },
    errors: [],
  },
  fieldConditions: { terrain: 'Grassy' },
} satisfies VsParseResult

export const seedSandboxParses = () => {
  seedParseVs(DEFAULT_SANDBOX_INPUT, DEFAULT_SANDBOX_PARSE)
  seedParseVs(DEMO_CALC, DEMO_CALC_PARSE)
}
