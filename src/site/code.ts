import { escapeText, icon } from './icons.ts'

export type Language = 'term' | 'listing' | 'prompt' | 'json'

export const commandText = (words: string) =>
  escapeText(words).replace(/\bmy-game\b|(?:-- )?--2d\b/g, '<span class="nowrap">$&</span>')

const span = (kind: string, words: string) =>
  `<span class="${kind}">${kind === 'typed' ? commandText(words) : escapeText(words)}</span>`

/** A line of a terminal or an AI session. What it starts with says who is talking. */
function sessionLine(line: string) {
  if (line.startsWith('You: ')) return `${span('mark', 'You:')} ${span('typed', line.slice(5))}`
  for (const sign of ['$', '→', '←'])
    if (line.startsWith(`${sign} `))
      return `${span(sign === '←' ? 'dim' : 'mark', sign)} ${span(sign === '←' ? 'said' : 'typed', line.slice(2))}`
  if (line.startsWith('+ ')) return span('added', line)
  if (line.startsWith('- ')) return span('removed', line)
  if (line.startsWith('# ')) return span('c', line)
  if (/^ {5,}/.test(line)) return span('typed', line)
  return line && span('dim', line)
}

const JSON_PARTS =
  /("(?:[^"\\]|\\.)*")(?=\s*:)|("(?:[^"\\]|\\.)*")|(-?\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g

function json(source: string) {
  let html = ''
  let last = 0
  for (const match of source.matchAll(JSON_PARTS)) {
    const [whole, key, text, number] = match
    html +=
      escapeText(source.slice(last, match.index)) + span(key ? 'f' : text ? 's' : number ? 'n' : 'k', whole)
    last = match.index + whole.length
  }
  return html + escapeText(source.slice(last))
}

function colour(source: string, language: Language) {
  if (language === 'json') return json(source)
  if (language === 'prompt') return span('typed', source)
  return source.split('\n').map(sessionLine).join('\n')
}

export const code = (source: string, language: Language = 'term') =>
  `<pre class="code" data-lang="${language}" tabindex="0">${colour(source, language)}</pre>`

/** Waits, in its place, for the script that can copy. */
export const copyButton = (text: string, words: string, kind: string, label = '') =>
  `<button hidden type="button" class="hold ${kind}" data-copy="${escapeText(text)}"${label && ` aria-label="${label}"`}>${icon('copy')}<span>${words}</span></button>`

/** A dark panel with a title and, when there is something to take away, a copy button. */
export const panel = (title: string, body: string, copied = '') =>
  `<div class="block dark"><div class="win-bar"><span>${escapeText(title)}</span>${copied && copyButton(copied, 'Copy', 'copy')}</div>${body}</div>`

export const term = (title: string, lines: string[], copied = '') =>
  panel(title, code(lines.join('\n')), copied)

/**
 * The parts of a set of tabs. Each tab is a radio, so they work with the keys and without a script. The radios are the
 * first things in the `tab-root` box, and `pane-1` shows while the first is picked.
 */
export function tabs(name: string, labels: string[]) {
  return {
    picks: labels
      .map(
        (_, at) =>
          `<input class="pick pick-${at + 1}" type="radio" name="${name}" id="${name}-${at + 1}"${at ? '' : ' checked'} />`,
      )
      .join(''),
    labels: labels
      .map((label, at) => `<label class="tab-${at + 1}" for="${name}-${at + 1}">${label}</label>`)
      .join(''),
  }
}
