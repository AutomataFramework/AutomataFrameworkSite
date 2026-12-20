import type { SiteFacts } from './site-facts.ts'

const live = (facts: SiteFacts, ...slugs: string[]) => {
  const missing = slugs.filter((slug) => !facts.liveSlugs.includes(slug))
  return missing.length > 0 ? `these examples are not live on the site: ${missing.join(', ')}.` : undefined
}

/** Each proof answers nothing when it holds, or says in words what is missing. */
export const PROOFS = {
  'same-ending-everywhere': (facts: SiteFacts) =>
    facts.frameworkEngines.join() !== 'Node,Chromium,WebKit'
      ? `the toolkit's checks ran in ${facts.frameworkEngines.join(', ')}.`
      : !facts.siteEngines.includes('firefox')
        ? 'the site no longer checks its examples in Firefox.'
        : live(facts, 'record-and-replay'),
  'the-page-around-is-built-in': (facts: SiteFacts) =>
    facts.languages.length !== 6
      ? `the shell speaks ${facts.languages.length} languages, not 6.`
      : live(facts, 'page-around-the-game', 'save-and-come-back', 'settings-for-everyone', 'say-hello'),
  'plays-with-anything': (facts: SiteFacts) => live(facts, 'move-with-anything'),
  'plays-together': (facts: SiteFacts) =>
    facts.packages.some((one) => one.folder === 'rooms')
      ? live(facts, 'play-together', 'play-online')
      : 'there is no rooms package.',
  'replays-and-captures': (facts: SiteFacts) =>
    ['record', 'replay', 'shot'].every((name) => facts.commands.includes(name))
      ? live(facts, 'record-and-replay')
      : 'the starter lacks record, replay or shot.',
  'extensions-are-opt-in': (facts: SiteFacts) =>
    facts.extensions.length > 0 ? undefined : 'the extensions package lists no features.',
  'skills-ship-with-the-starter': (facts: SiteFacts) =>
    facts.skills.length === 4 && facts.mcp
      ? undefined
      : 'the starter lacks its four skills or its tools file.',
}
