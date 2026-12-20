import { PROOFS } from './proofs.ts'
import type { SiteFacts } from './site-facts.ts'

type Claim = { title: string; line: string } & (
  | { state: 'works'; proof: keyof typeof PROOFS }
  | { state: 'building' }
)
export const CLAIMS: Claim[] = [
  {
    title: 'Your agent can’t quietly break your game',
    line: 'Every change your AI helper makes is replayed and checked.',
    state: 'works',
    proof: 'same-ending-everywhere',
  },
  {
    title: 'The part after the demo comes built in',
    line: 'Saves, menus, settings, accessibility and six languages.',
    state: 'works',
    proof: 'the-page-around-is-built-in',
  },
  {
    title: 'Play it with anything',
    line: 'Touch, gamepad, keyboard and mouse. Players can change any button.',
    state: 'works',
    proof: 'plays-with-anything',
  },
  {
    title: 'Play together',
    line: 'Four players on one screen, or online with rollback.',
    state: 'works',
    proof: 'plays-together',
  },
  {
    title: 'Replays and saved captures',
    line: 'Watch a round again, jump anywhere, and keep a picture or a video.',
    state: 'works',
    proof: 'replays-and-captures',
  },
  {
    title: 'Extensions and a HUD that changes',
    line: 'A game opts into health, items or maps by name. HUD pieces show and hide by rule.',
    state: 'works',
    proof: 'extensions-are-opt-in',
  },
  {
    title: 'Built for agents',
    line: 'Small files with plain names, and skills that teach an agent the toolkit.',
    state: 'works',
    proof: 'skills-ship-with-the-starter',
  },
  {
    title: 'Change it yourself, without another prompt',
    line: 'Free editors in the browser that work on a tablet.',
    state: 'building',
  },
  {
    title: '3D games',
    line: '2D works today. 3D is planned after the core game systems.',
    state: 'building',
  },
]

export function checkClaims(facts: SiteFacts) {
  for (const claim of CLAIMS) {
    if (claim.state !== 'works') continue
    if (!(claim.proof in PROOFS))
      throw new Error(`The claim "${claim.title}" is stamped "Works today" and names no proof.`)
    const failed = PROOFS[claim.proof](facts)
    if (failed !== undefined)
      throw new Error(
        `The claim "${claim.title}" is stamped "Works today", but its proof (${claim.proof}) does not hold: ${failed}`,
      )
  }
}
