import { overview } from './overview.ts'
export interface Section {
  id?: string
  title?: string
  short?: string
  paragraphs: string[]
  items?: string[]
  panel?: string[]
}
export const groups = ['Start', 'Coming from', 'How it works', 'Agents', 'Project'] as const
type Guide = { title: string; slug: string; group: (typeof groups)[number]; line: string } & (
  | { state: 'soon' }
  | { state: 'written'; body: Section[] }
)
export const guides: Guide[] = [
  {
    title: 'Overview',
    line: 'What Automata is and how a game is put together.',
    group: 'Start',
    slug: 'overview',
    state: 'written',
    body: overview,
  },
  {
    title: 'Determinism & Replay',
    line: 'Why the same inputs always give the same game.',
    group: 'How it works',
    slug: 'determinism-and-replay',
    state: 'soon',
  },
  {
    title: 'Agent Rules & Skills',
    line: 'AGENTS.md, the four skills and the tools.',
    group: 'Agents',
    slug: 'agent-rules-and-skills',
    state: 'soon',
  },
  { title: 'FAQ', line: 'Short answers to common questions.', group: 'Project', slug: 'faq', state: 'soon' },
  {
    title: 'Mobile & Accessibility Shell',
    line: 'Touch, turning, safe areas and settings for everyone.',
    group: 'How it works',
    slug: 'mobile-and-accessibility-shell',
    state: 'soon',
  },
  {
    title: 'Capabilities & MIT License',
    line: 'What works, what is planned and what the licence covers.',
    group: 'Project',
    slug: 'capabilities-and-mit-license',
    state: 'soon',
  },
  {
    title: 'From Unity',
    line: 'GameObjects, scenes and ScriptableObjects, as files and rules.',
    group: 'Coming from',
    slug: 'from-unity',
    state: 'soon',
  },
  {
    title: 'From Godot',
    line: 'Nodes, scenes and signals, as files and rules.',
    group: 'Coming from',
    slug: 'from-godot',
    state: 'soon',
  },
  {
    title: 'From Unreal',
    line: 'Actors and Blueprints, as files and rules.',
    group: 'Coming from',
    slug: 'from-unreal',
    state: 'soon',
  },
  {
    title: 'From GameMaker',
    line: 'Objects, events and rooms, as files and rules.',
    group: 'Coming from',
    slug: 'from-gamemaker',
    state: 'soon',
  },
  {
    title: 'From Web',
    line: 'State, components and frames, as a game loop.',
    group: 'Coming from',
    slug: 'from-web',
    state: 'soon',
  },
]
export const written = guides.filter((guide) => guide.state === 'written')
