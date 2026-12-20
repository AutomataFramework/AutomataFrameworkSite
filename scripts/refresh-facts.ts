import { execFileSync } from 'node:child_process'
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import type { Facts } from '../src/facts/facts.ts'
import { readFacts, type Sources } from '../src/facts/read.ts'

const run = (cwd: string, command: string, ...args: string[]) =>
  execFileSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 32000000 })
export function gitSources(
  paths: Record<'framework' | 'examples', string>,
  refs: Record<'framework' | 'examples', string>,
  published: Sources['published'],
): Sources {
  const commits = { ...refs }
  for (const key of ['framework', 'examples'] as const)
    commits[key] = run(paths[key], 'git', 'rev-parse', `${refs[key]}^{commit}`).trim()
  return {
    published,
    commit: (key) => commits[key],
    list: (key, path) =>
      run(paths[key], 'git', 'ls-tree', '--name-only', `${commits[key]}:${path}`)
        .trim()
        .split('\n')
        .filter(Boolean),
    read: (key, path) => run(paths[key], 'git', 'show', `${commits[key]}:${path}`),
  }
}

export function serialize(facts: Facts): string {
  return `${JSON.stringify(
    facts,
    (_, value) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(
            Object.keys(value)
              .sort()
              .map((key) => [key, value[key]]),
          )
        : value,
    2,
  )}\n`
}
function refresh(temp: string) {
  const { values } = parseArgs({
    options: {
      framework: { type: 'string' },
      examples: { type: 'string' },
      ref: { type: 'string' },
      check: { type: 'boolean' },
    },
  })
  const file = 'src/facts/facts.json'
  const previous = values.check ? readFileSync(file, 'utf8') : ''
  const pinned: Facts | undefined = previous ? JSON.parse(previous) : undefined
  const paths = { framework: '', examples: '' }
  const refs = { ...paths }
  for (const key of ['framework', 'examples'] as const) {
    const local = values[key]
    paths[key] = local ?? join(temp, key)
    refs[key] = pinned?.sources[key] ?? values.ref ?? 'origin/main'
    if (!local) {
      const url = `https://github.com/AutomataFramework/AutomataFramework${key === 'examples' ? 'Examples' : ''}`
      run(temp, 'git', 'init', '-q', key)
      run(paths[key], 'git', 'fetch', '-q', '--depth=1', url, pinned?.sources[key] ?? values.ref ?? 'main')
      refs[key] = 'FETCH_HEAD'
    }
  }
  const sources = gitSources(paths, refs, (name) => {
    const folder = mkdtempSync(join(temp, 'npm'))
    const tag = pinned?.sources.npm[name]?.version ?? 'preview'
    if (
      !pinned?.sources.npm[name] &&
      run(
        folder,
        'curl',
        '-sS',
        '-o',
        '/dev/null',
        '-w',
        '%{http_code}',
        `https://registry.npmjs.org/${encodeURIComponent(name)}`,
      ) === '404'
    )
      return { version: '', integrity: '', files: {} }
    const [packed] = JSON.parse(run(folder, 'npm', 'pack', `${name}@${tag}`, '--ignore-scripts', '--json'))
    run(folder, 'tar', '-xzf', packed.filename)
    const root = join(folder, 'package')
    const files = Object.fromEntries(
      ['package.json', ...globSync('**/*.d.ts', { cwd: root })].map((path) => [
        path,
        readFileSync(join(root, path), 'utf8'),
      ]),
    )
    return { files, version: packed.version, integrity: packed.integrity }
  })
  const facts = readFacts(sources)
  const next = execFileSync('biome', ['format', '--stdin-file-path', file], {
    input: serialize(facts),
    encoding: 'utf8',
  })
  if (!values.check) writeFileSync(file, next)
  else if (previous !== next) {
    const fields = Object.keys(facts) as (keyof Facts)[]
    throw Error(
      'Facts differ: ' +
        (fields
          .filter((key) => JSON.stringify(pinned?.[key]) !== JSON.stringify(JSON.parse(next)[key]))
          .join(', ') || 'format or extra field'),
    )
  }
}
if (import.meta.main) {
  const temp = mkdtempSync(join(tmpdir(), 'site-facts-'))
  try {
    refresh(temp)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}
