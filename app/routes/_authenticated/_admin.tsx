import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { isAdmin, isDevBypassAuth } from '~/auth/admin'

const AdminLayout = () => <Outlet />

// Work-in-progress pages (teams, the Pokémon library, /design) are for admins
// only. The parent `_authenticated` layout sends signed-out users to sign-in
// first. The API enforces the same rule with `adminProcedure`.
export const Route = createFileRoute('/_authenticated/_admin')({
  beforeLoad: ({ context }) => {
    // Before Clerk loads, the claims are empty. The router runs this guard
    // again when Clerk loads (see main.tsx).
    if (!context.auth.isLoaded && !isDevBypassAuth()) return
    if (!isAdmin(context.auth)) {
      throw redirect({ to: '/' })
    }
  },
  component: AdminLayout,
})
