import { useAuth } from '@clerk/react'

type SessionClaimsSource = Pick<ReturnType<typeof useAuth>, 'sessionClaims'>

export const isDevBypassAuth = (): boolean =>
  import.meta.env.DEV && import.meta.env.VITE_DEV_BYPASS_AUTH === 'true'

// Work-in-progress features (teams, the Pokémon library, /design) are for
// admins only. The API enforces the same rule with `adminProcedure`, so this
// check only decides what the UI shows.
export const isAdmin = (auth: SessionClaimsSource): boolean =>
  isDevBypassAuth() || auth.sessionClaims?.metadata?.role === 'admin'

export const useIsAdmin = (): boolean => isAdmin(useAuth())
