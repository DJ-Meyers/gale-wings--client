import { useIsAdmin } from '~/auth/admin'
import { AccountButton } from '~/components/ui/AccountButton'
import { MobileNav } from '~/components/ui/MobileNav'
import { PokemonNavLink } from '~/components/ui/PokemonNavLink'
import { SiteTitle } from '~/components/ui/SiteTitle'
import { TeamsNavLink } from '~/components/ui/TeamsNavLink'
import { ThemeToggle } from '~/components/ui/ThemeToggle'

// Shared page chrome. Matches the container the root previously applied so no
// page's effective width changes; pages keep their own inner widths. The main
// region also owns the shared vertical page padding (py-4) so individual pages
// don't set their own top/bottom padding. On phones (below sm) the body has
// no side padding (see index.css), so px-5 is the whole page margin: a 360px
// viewport leaves exactly the 320px minimum for a sandbox panel.
const CONTAINER = 'mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8'

interface Properties {
  children: React.ReactNode
}

export const Layout = ({ children }: Properties) => {
  const isAdmin = useIsAdmin()

  return (
    <div className="flex min-h-screen flex-col">
      <header>
        <div
          className={`${CONTAINER} flex items-center justify-between gap-4 py-3`}
        >
          <SiteTitle />
          <div className="flex items-center gap-6">
            {isAdmin && (
              <nav className="hidden items-center gap-4 md:flex">
                <TeamsNavLink />
                <PokemonNavLink />
              </nav>
            )}
            <div className="hidden items-center gap-3 md:flex">
              <ThemeToggle />
              <AccountButton />
            </div>
            <MobileNav />
          </div>
        </div>
      </header>

      <main className={`${CONTAINER} flex-1 py-4`}>{children}</main>

      <footer className="mt-auto">
        <div className={`${CONTAINER} py-6`} />
      </footer>
    </div>
  )
}
