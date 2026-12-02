// The preview link for every pull request (`.github/workflows/preview.yml`). The workflow builds the site's pages
// from the pull request's commit, uploads them to the `automata-site-preview` Worker (`preview/wrangler.jsonc`) under
// the alias `pr-<number>`, and keeps one comment on the pull request with the link. The link stays the same on every
// push and always shows the newest one. A merge to `main` deploys the Worker, so its own link shows `main`.
//
// Only the pages: the waitlist's functions, its database and the mailer are not part of a preview, so a sign-up there
// goes nowhere and never touches real sign-ups.
//
//   node scripts/preview.ts link <log>       prints the link from wrangler's upload output, or fails
//   node scripts/preview.ts comment          writes or updates the comment (GH_TOKEN, GITHUB_REPOSITORY, PR, SHA, LINK)
import { readFileSync } from 'node:fs'

/** The first line of the comment this job keeps, so the next push finds it. */
export const marker = '<!-- automata-preview -->'

const bot = 'github-actions[bot]'

/** The link from `wrangler versions upload` output: the pull request's alias link, else the one-version link. */
export function previewLink(log: string): string | null {
  const find = (label: string) => new RegExp(`^${label}:\\s*(https://\\S+)\\s*$`, 'm').exec(log)?.[1] ?? null
  return find('Version Preview Alias URL') ?? find('Version Preview URL')
}

export function commentBody(link: string, sha: string): string {
  return [
    marker,
    `**[Open the site for this pull request](${link})**`,
    '',
    `Built from \`${sha.slice(0, 7)}\`. The link stays the same and shows the newest push. The waitlist form does not send anything here.`,
  ].join('\n')
}

interface Comment {
  id: number
  body?: string | null
  user?: { login: string } | null
}

/** The comment this job wrote before, if any: only the bot's, so a person quoting the marker is left alone. */
export function ourComment(comments: Comment[]): number | null {
  return comments.find((c) => c.user?.login === bot && c.body?.startsWith(marker))?.id ?? null
}

async function github(path: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(`https://api.github.com/${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${process.env.GH_TOKEN}`,
      accept: 'application/vnd.github+json',
      'content-type': 'application/json',
    },
  })
  if (!response.ok) throw new Error(`GitHub ${init.method ?? 'GET'} ${path}: ${response.status}`)
  return response.json()
}

async function comment(): Promise<void> {
  const { GITHUB_REPOSITORY: repo, PR: pr, SHA: sha, LINK: link } = process.env
  if (!repo || !pr || !sha || !link) throw new Error('comment needs GITHUB_REPOSITORY, PR, SHA and LINK')
  const body = JSON.stringify({ body: commentBody(link, sha) })
  const comments: Comment[] = []
  for (let page = 1; ; page += 1) {
    // oxlint-disable-next-line no-await-in-loop -- pages come one after another
    const batch = (await github(`repos/${repo}/issues/${pr}/comments?per_page=100&page=${page}`)) as Comment[]
    comments.push(...batch)
    if (batch.length < 100) break
  }
  const id = ourComment(comments)
  if (id === null) await github(`repos/${repo}/issues/${pr}/comments`, { method: 'POST', body })
  else await github(`repos/${repo}/issues/comments/${id}`, { method: 'PATCH', body })
  console.log(`${id === null ? 'Added' : 'Updated'} the preview comment: ${link}`)
}

if (import.meta.main) {
  const [command, arg] = process.argv.slice(2)
  if (command === 'link' && arg) {
    const link = previewLink(readFileSync(arg, 'utf8'))
    if (!link) throw new Error('wrangler printed no preview link')
    console.log(link)
  } else if (command === 'comment') await comment()
  else throw new Error('use: link <log> | comment')
}
