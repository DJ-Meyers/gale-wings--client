import { ClerkProvider, useAuth } from '@clerk/react'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'

import { prefetchStaticData } from '~/data/prefetch'
import { getRouter } from '~/router'
import { seedSandboxParses } from '~/sandbox/seededParses'

const router = getRouter()

// Fire-and-forget so first useQuery() against listSpecies / listMoves /
// listItems / listAbilities either hits the warm cache or de-dupes onto
// this in-flight request rather than triggering another network round trip.
void prefetchStaticData()

// Before the first render, so the default calc and the Quick Calc demo calc
// resolve from cache with no parser request.
seedSandboxParses()

const App = () => {
  const auth = useAuth()

  useEffect(() => {
    if (auth.isLoaded) {
      void router.invalidate()
    }
  }, [auth.isLoaded, auth.isSignedIn])

  // Render at once, also while Clerk loads. The sandbox does not need auth,
  // so it must not wait for clerk-js. The `_authenticated` layout waits for
  // Clerk on its own, and this effect re-runs the route guards when it loads.
  return <RouterProvider router={router} context={{ auth }} />
}

createRoot(document.querySelector('#root')!).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/teams"
    >
      <App />
      <Toaster closeButton position="bottom-center" richColors theme="system" />
    </ClerkProvider>
  </StrictMode>,
)
