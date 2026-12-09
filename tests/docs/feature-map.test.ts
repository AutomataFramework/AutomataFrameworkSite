// The feature map (`docs/superpowers/features.md`) is the reviewer's and the walker's list of journeys. Each row
// names the journey test that proves it. This fails both ways: when a row has no test, or names a test that is not
// there (matched as a test's own title, not as words anywhere in its file), and when a journey test has no row.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

type Row = { journey: string; file: string; title: string }

/** The journey rows of a feature map: every table row that is not a header or its rule. */
function rowsOf(text: string): Row[] {
  return text
    .split('\n')
    .filter((line) => line.startsWith('|') && !/^\|\s*(Journey|-)/.test(line))
    .map((line) => {
      const [journey = '', file = '', title = ''] = line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim())
      return { journey, file: file.replace(/^`|`$/g, ''), title: title.replace(/^"|"$/g, '') }
    })
}

/**
 * The titles of the tests a journey file defines: the string a call such as `test('…', async …)`, a parked one
 * (`test.fixme`, `test.skip`, `test.only`, `test.fail`, `test.slow`) or a helper that wraps it (`posting('…', …)`)
 * takes first, then a details object if it has one (`{ tag: … }`), then its body (async or not, an arrow or a
 * `function`). A parked test may have no body at all. Other methods (`test.step`, `test.describe`) and calls whose
 * next argument is not a body are not tests.
 */
function titlesIn(source: string): string[] {
  const call = new RegExp(
    [
      String.raw`(?<![.\w])\w+(?<parked>\.(?:fixme|skip|only|fail|slow))?\(\s*`,
      String.raw`(?<quote>['"\x60])(?<title>(?:\\.|(?!\k<quote>)[^\\])*)\k<quote>\s*`,
      String.raw`(?:,\s*(?:\{(?:[^{}]|\{[^{}]*\})*\}\s*,\s*)?(?<body>async\b|function\b|\([^()]*\)\s*=>|\w+\s*=>)`,
      String.raw`|,?\s*\))`,
    ].join(''),
    'g',
  )
  return [...source.matchAll(call)]
    .filter((found) => found.groups?.body !== undefined || found.groups?.parked !== undefined)
    .map((found) => (found.groups?.title ?? '').replace(/\\(.)/g, '$1'))
}

/**
 * What is wrong with the map, as plain sentences: a journey with no test, a test that is not where it says, and a
 * journey test that no row names.
 */
function mapProblems(rows: Row[], files: string[], read: (path: string) => string | undefined): string[] {
  const rowProblems = rows.flatMap(({ journey, file, title }) => {
    if (!journey) return [`A row has no journey: ${file} ${title}`]
    if (!file || !title) return [`"${journey}" has no test.`]
    const source = read(file)
    if (source === undefined) return [`"${journey}" names ${file}, which is not there.`]
    return titlesIn(source).includes(title)
      ? []
      : [`"${journey}" names the test "${title}", which ${file} does not have.`]
  })
  const named = new Set(rows.map(({ file, title }) => `${file}\n${title}`))
  const testProblems = files.flatMap((file) =>
    titlesIn(read(file) ?? '')
      .filter((title) => !named.has(`${file}\n${title}`))
      .map((title) => `${file} has the test "${title}", which no row names.`),
  )
  return [...rowProblems, ...testProblems]
}

const root = join(import.meta.dirname, '..', '..')
const readAt = (path: string): string | undefined =>
  existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : undefined
/** Every journey file, as the map spells its path. */
const journeyFiles = (): string[] =>
  readdirSync(join(root, 'tests', 'journeys'))
    .filter((name) => name.endsWith('.journey.ts'))
    .map((name) => `tests/journeys/${name}`)
    .sort()

test('a row with no test, a missing file or a missing title is named', () => {
  const rows = rowsOf(
    [
      '| Journey | Test file | Test |',
      '| --- | --- | --- |',
      '| plays | `a.journey.ts` | "plays the game" |',
      '| no test | | |',
      '| gone | `b.journey.ts` | "anything" |',
      '| renamed | `a.journey.ts` | "an old title" |',
    ].join('\n'),
  )
  const files: Record<string, string> = { 'a.journey.ts': "test('plays the game', async () => {})" }
  expect(mapProblems(rows, ['a.journey.ts'], (path) => files[path])).toEqual([
    '"no test" has no test.',
    '"gone" names b.journey.ts, which is not there.',
    '"renamed" names the test "an old title", which a.journey.ts does not have.',
  ])
})

test("a row's title must be a test's own title, not words found elsewhere in the file", () => {
  const rows = rowsOf(['| plays | `a.journey.ts` | "plays the game" |'].join('\n'))
  const source = [
    '// This file plays the game.',
    "const words = 'plays the game'",
    "test('plays the game again', async () => {})",
  ].join('\n')
  expect(mapProblems(rows, [], () => source)).toEqual([
    '"plays" names the test "plays the game", which a.journey.ts does not have.',
  ])
})

test('a journey test that no row names is named', () => {
  const rows = rowsOf(['| plays | `a.journey.ts` | "plays the game" |'].join('\n'))
  const source = [
    "test('plays the game', async ({ page }) => {})",
    "test.describe('a group', () => {})",
    "posting(\n  'joins the list',\n  async ({ page }) => {},\n)",
    "test.step('a step', async () => {})",
  ].join('\n')
  expect(mapProblems(rows, ['a.journey.ts'], () => source)).toEqual([
    'a.journey.ts has the test "joins the list", which no row names.',
  ])
})

test("a test's title is read whole, with its quotes, over lines and in any quote mark", () => {
  const source = [
    'test(\'no pick, or "Not sure yet", joins\', async () => {})',
    'posting(\n  "it\'s there",\n  async () => {},\n)',
    'test(`back ticks`, async () => {})',
  ].join('\n')
  expect(titlesIn(source)).toEqual(['no pick, or "Not sure yet", joins', "it's there", 'back ticks'])
})

test('a test whose body is not async, and a parked test, are tests too', () => {
  const source = [
    "test('not async', ({ page }) => {})",
    "test('a plain function', function () {})",
    "test.fixme('parked to fix', async ({ page }) => {})",
    "test.skip('parked to skip', async () => {})",
    "test.describe('a group', () => {})",
    "test.step('a step', async () => {})",
    "test.skip(browserName === 'webkit', 'not on Safari')",
    "page.on('pageerror', (error) => {})",
  ].join('\n')
  expect(titlesIn(source)).toEqual(['not async', 'a plain function', 'parked to fix', 'parked to skip'])
})

test('a test with a details object, and a parked test with no body, are tests too', () => {
  const source = [
    "test('with details', { tag: '@slow' }, async ({ page }) => {})",
    "test.fixme('parked, no body')",
    "test.skip('parked, no body either', )",
    "page.getByRole('link', { name: 'Home' })",
    "expect(row, 'a message')",
  ].join('\n')
  expect(titlesIn(source)).toEqual(['with details', 'parked, no body', 'parked, no body either'])
})

test('every journey on the feature map has its test, and every journey test has its row', () => {
  const map = readAt('docs/superpowers/features.md')
  expect(map, 'docs/superpowers/features.md').toBeDefined()
  const rows = rowsOf(map ?? '')
  expect(rows.length).toBeGreaterThan(0)
  expect(mapProblems(rows, journeyFiles(), readAt)).toEqual([])
})
