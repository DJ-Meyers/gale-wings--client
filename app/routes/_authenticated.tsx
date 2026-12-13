import { useAuth } from '@clerk/react'
import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { isDevBypassAuth } from '~/auth/admin'

// The app renders before Clerk loads (see main.tsx). Until Clerk loads, the
// auth state is unknown, so show nothing here. This also stops protected
// queries from going out without a session token.
const AuthenticatedLayout = () => {
  const { isLoaded } = useAuth()
  if (!isLoaded && !isDevBypassAuth()) return null
  return <Outlet />
}

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ context, location }) => {
    if (isDevBypassAuth()) return

    if (!context.auth.isLoaded) return
    if (!context.auth.isSignedIn) {
      throw redirect({
        to: '/sign-in',
        search: { redirect: location.href },
      })
    }
  },
  component: AuthenticatedLayout,
})
