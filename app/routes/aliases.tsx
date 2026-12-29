import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

// The Alias Explorer moved to /about/aliases, next to the other parser
// resources. Keep old /aliases links working.
export const Route = createFileRoute('/aliases')({
  validateSearch: z.object({ q: z.string().optional().catch(undefined) }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/about/aliases', search })
  },
})
