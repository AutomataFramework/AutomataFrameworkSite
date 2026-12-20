import { expect, test } from 'vitest'
import { exportedNames } from '../../src/facts/exported-names.ts'

test.each([
  ['export const first=1, second=2', ['first', 'second']],
  ['export type Shape = string', ['Shape']],
  ['export interface World {}', ['World']],
  ['export { walk as move } from "./walk.js"', ['move']],
  ['export type { Game } from "./game.js"', ['Game']],
  ['export * as helpers from "./helpers.js"', ['helpers']],
  ['export * from "./more.js"', ['next']],
] as const)('reads %s', (source, expected) => {
  expect(
    exportedNames('index.d.ts', (path) =>
      path === 'index.d.ts' ? source : 'export declare function next(): void',
    ),
  ).toEqual(expected)
})
test('unknown exports fail loudly', () => {
  expect(() => exportedNames('index.ts', () => 'export default 3')).toThrow('Unknown export')
})
