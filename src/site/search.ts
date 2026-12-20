import { API } from './api-list.ts'
import type { Route } from './routes.ts'
export interface Result {
  kind: string
  title: string
  detail: string
  path: string
}
export function searchIndex(routes: Route[]): Result[] {
  return [
    ...routes.flatMap(({ path, listed }) =>
      listed ? [{ ...listed, title: listed.title.split(':')[0] ?? listed.title, path }] : [],
    ),
    ...API.flatMap((group) =>
      group.entries.map(({ name, line }) => ({
        kind: 'API',
        title: name,
        detail: `@automataframework/${group.folder} · ${line}`,
        path: `/api/#${name.replaceAll(' ', '-')}`,
      })),
    ),
  ]
}
export function matches(index: Result[], query: string) {
  const words = query.trim().toLowerCase().split(/\s+/)
  return index
    .filter(({ title, detail }) => words.every((word) => `${title} ${detail}`.toLowerCase().includes(word)))
    .slice(0, 6)
}
