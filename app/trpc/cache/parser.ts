import type { VsParseResult } from '~/hooks/api/data'
import { trpcProxy } from '~/trpc/proxy'
import { queryClient } from '~/trpc/query-client'

// Cache helpers for parser.* query keys. Built on the trpcProxy + queryClient
// singletons, the same instances the React provider uses, so these hit the
// same cache slots as useParseVs() (see app/trpc/cache/teams.ts).

// Seed (setQueryData): prime a parseVs result so useParseVs(input) resolves
// from cache. parseVs queries use staleTime: Infinity, so a seeded input
// never triggers a request.
export const seedParseVs = (input: string, result: VsParseResult) =>
  queryClient.setQueryData(
    trpcProxy.parser.parseVs.queryKey({ input }),
    result,
  )
