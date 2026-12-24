import type { Language } from '../code.ts'
import type { IconName } from '../icons.ts'
import { agents } from './agent-rules-and-skills.ts'
import { capabilities } from './capabilities-and-mit-license.ts'
import { replay } from './determinism-and-replay.ts'
import { faq } from './faq.ts'
import { mobile } from './mobile-and-accessibility-shell.ts'
import { overview } from './overview.ts'

interface Tab {
  copied: string
  copyLabel: string
  title: string
  language?: Language
  lines: string[]
}
export type Block =
  | { kind: 'words'; words: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'panel'; title: string; lines: string[]; language?: Language; copied?: string }
  | { kind: 'tabs'; name: string; label: string; tabs: Tab[] }
  | { kind: 'note'; mark: IconName; title: string; words: string }
  | { kind: 'links'; links: { small: string; words: string; to: string }[] }
export type Section = { short?: string; paragraphs?: string[]; items?: string[]; blocks?: Block[] } & (
  | { panel: string[]; panelTitle: string }
  | { panel?: undefined; panelTitle?: undefined }
) &
  ({ id: string; title: string } | { id?: undefined; title?: undefined })
export type GroupName =
  | 'Get started'
  | 'Make it yours'
  | "How it's built"
  | 'Game code'
  | 'Commands and tools'
export interface Page {
  title: string
  slug: string
  /** Its place in the list of guides. */
  group: GroupName
  line: string
  body: Section[]
}
type Guide = ({ state: 'written' } & Page) | { state: 'soon'; title: string; slug: string }
export const guides: Guide[] = [
  {
    title: 'What a game is made of',
    line: 'The files in a game, and what each one is for.',
    group: 'Get started',
    slug: 'overview',
    state: 'written',
    body: overview,
  },
  {
    title: 'Determinism & Replay',
    line: 'Why the same inputs always give the same game.',
    group: 'Game code',
    slug: 'determinism-and-replay',
    state: 'written',
    body: replay,
  },
  {
    title: 'Agent Rules & Skills',
    line: 'AGENTS.md, the starter skills and the tools.',
    group: 'Commands and tools',
    slug: 'agent-rules-and-skills',
    state: 'written',
    body: agents,
  },
  {
    title: 'FAQ',
    line: 'Short answers to common questions.',
    group: 'Get started',
    slug: 'faq',
    state: 'written',
    body: faq,
  },
  {
    title: 'Phone controls and the settings menu',
    line: 'Touch, turning, safe areas and settings for everyone.',
    group: 'Make it yours',
    slug: 'mobile-and-accessibility-shell',
    state: 'written',
    body: mobile,
  },
  {
    title: 'Capabilities & MIT License',
    line: 'What works today, what comes next and what the licence covers.',
    group: "How it's built",
    slug: 'capabilities-and-mit-license',
    state: 'written',
    body: capabilities,
  },
  {
    title: 'From Unity',
    slug: 'from-unity',
    state: 'soon',
  },
  {
    title: 'From Godot',
    slug: 'from-godot',
    state: 'soon',
  },
  {
    title: 'From Unreal',
    slug: 'from-unreal',
    state: 'soon',
  },
  {
    title: 'From GameMaker',
    slug: 'from-gamemaker',
    state: 'soon',
  },
  {
    title: 'From Web',
    slug: 'from-web',
    state: 'soon',
  },
]
export const written = guides.filter((guide) => guide.state === 'written')
