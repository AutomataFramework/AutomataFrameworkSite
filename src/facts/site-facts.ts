import { EXAMPLES } from '../examples/list.ts'
import type { Facts } from './facts.ts'
export function siteFacts(facts: Facts, siteEngines: readonly string[]) {
  const liveSlugs = EXAMPLES.map((one) => one.slug)
  for (const { slug, phoneFrame } of EXAMPLES) {
    const game = facts.examplesInRepository.find((one) => one.slug === slug)
    if (game?.size.length !== 2 || game.size.some((value) => !Number.isInteger(value) || value <= 0))
      throw Error(`Missing game dimensions for ${slug}`)
    const [width = 0, height = 0] = game.size
    if (phoneFrame === 'picture' && width * 9 !== height * 16)
      throw Error(`Update the phone frame for ${slug} to match ${width} by ${height}`)
  }
  return {
    ...facts,
    liveSlugs,
    siteEngines,
    upcoming: facts.examplesInRepository.filter((one) => !liveSlugs.includes(one.slug)),
  }
}
export type SiteFacts = ReturnType<typeof siteFacts>
