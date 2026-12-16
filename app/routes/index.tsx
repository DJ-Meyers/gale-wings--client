import { createFileRoute } from '@tanstack/react-router'

import { CalcResultPanel } from '~/components/sandbox/CalcResultPanel'
import { SandboxPokemonPanel } from '~/components/sandbox/SandboxPokemonPanel'
import { VsParseInput } from '~/components/sandbox/VsParseInput'

const IndexPage = () => (
  <div className="mx-auto flex max-w-[1400px] flex-col gap-3">
    <VsParseInput />
    {/* gap-4 here matches the gap between the attacker and defender panels
        (side by side or stacked), so all three panels are evenly spaced. */}
    <div className="flex flex-col gap-4">
      <CalcResultPanel />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4">
        <SandboxPokemonPanel side="attacker" />
        <SandboxPokemonPanel side="defender" />
      </div>
    </div>
  </div>
)

export const Route = createFileRoute('/')({
  component: IndexPage,
})
