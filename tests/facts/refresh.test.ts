import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { expect, test } from 'vitest'
import { gitSources, serialize } from '../../scripts/refresh-facts.ts'
import { readFacts, type Sources } from '../../src/facts/read.ts'
import fixture from '../fixtures/facts/tree.json'

const tree: Record<string, string> = fixture
const published = () => ({
  version: '1',
  integrity: 'fixture',
  files: {
    'package.json': tree['packages/demo/package.json'] ?? '',
    'dist/index.d.ts': 'export declare const value:number',
  },
})
const memory: Sources = {
  commit: () => 'fixture',
  published,
  read: (_, path) => tree[path] ?? '',
  list: (_, path) =>
    [
      ...new Set(
        Object.keys(tree)
          .filter((file) => file.startsWith(`${path}/`))
          .map((file) => file.slice(path.length + 1).split('/')[0] ?? ''),
      ),
    ].sort(),
}
test('refresh repeats byte for byte and a single source changes one field', () => {
  const facts = readFacts(memory)
  expect(serialize(facts)).toBe(serialize(readFacts(memory)))
  expect(facts.packages.find((one) => one.name === 'demo')?.entries[0]).toMatchObject({
    published: ['value'],
    atCommit: ['value'],
  })
  expect(
    readFacts({
      ...memory,
      read: (key, path) => (path === 'playwright.config.ts' ? 'webkit' : memory.read(key, path)),
    }),
  ).toEqual({ ...facts, frameworkEngines: ['Node', 'WebKit'] })
})
test('a local ref reads only committed fixture files', () => {
  const root = mkdtempSync(join(tmpdir(), 'facts-'))
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root })
  try {
    git('init', '-q')
    for (const [path, data] of Object.entries(tree)) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), data)
    }
    git('add', '.')
    git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', 'commit', '-qm', 'Fixture')
    writeFileSync(join(root, 'playwright.config.ts'), 'webkit')
    const sources = gitSources(
      { framework: root, examples: root },
      { framework: 'HEAD', examples: 'HEAD' },
      published,
    )
    expect(serialize(readFacts(sources))).toEqual(serialize(readFacts({ ...memory, commit: sources.commit })))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
