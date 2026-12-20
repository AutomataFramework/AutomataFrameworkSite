import { execFileSync } from 'node:child_process'
import { expect, test } from 'vitest'
import config from '../../vite.config.ts'
import { pages } from './pages.ts'

test('the tracked shells and build inputs match the registry exactly', () => {
  const tracked = execFileSync('git', ['ls-files', '*.html'], { encoding: 'utf8' }).trim().split('\n')
  const files = pages.map(({ route }) => route.file)
  expect(files.toSorted()).toEqual(tracked.toSorted())
  expect(config.build?.rollupOptions?.input).toEqual(files)
  expect(new Set(pages.map(({ route }) => route.path)).size).toBe(files.length)
  for (const { shell, route } of pages) {
    for (const mark of ['head', 'top', 'main', 'foot'])
      expect(shell.split(`<!-- site:${mark} -->`), route.file).toHaveLength(2)
    if (/^\/(404\.html|privacy|waitlist)/.test(route.path))
      expect(route).toMatchObject({ listed: null, current: null })
  }
})
