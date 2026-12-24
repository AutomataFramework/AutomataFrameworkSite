import { exportedNames } from './exported-names.ts'
import type { Facts } from './facts.ts'
export interface Sources {
  commit(repository: 'framework' | 'examples'): string
  list(repository: 'framework' | 'examples', folder: string): string[]
  read(repository: 'framework' | 'examples', path: string): string
  /** The published version of a package, its integrity, and its type declaration files by path. */
  published(name: string): { version: string; integrity: string; files: Record<string, string> }
}

export function readFacts(sources: Sources): Facts {
  const read = (path: string) => sources.read('framework', path)
  const template = 'packages/create-automata/template'
  const npm: Facts['sources']['npm'] = {}
  const manifests = sources
    .list('framework', 'packages')
    .map((folder) => ({ folder, manifest: JSON.parse(read(`packages/${folder}/package.json`)) }))
  const uses = (manifest: { dependencies?: object; peerDependencies?: object }) => ({
    ...manifest.dependencies,
    ...manifest.peerDependencies,
  })
  const published = manifests.filter((one) => !one.manifest.private)
  const packages = published.map(({ folder, manifest }) => {
    const root = `packages/${folder}/`
    const { name, license, description = '', bin = {} } = manifest
    const { version, integrity, files } = sources.published(name)
    if (version) npm[name] = { version, integrity }
    const entries = Object.keys(manifest.exports).flatMap((path) => {
      const types = manifest.exports[path].types
      if (!types || path.includes('*')) return []
      const installed = JSON.parse(files['package.json'] ?? '{}').exports?.[path]?.types
      return [
        {
          path,
          atCommit: exportedNames(types.replace('./dist/', 'src/').replace('.d.ts', '.ts'), (file) =>
            read(root + file),
          ),
          published: installed
            ? exportedNames(installed.slice(2), (file) => {
                const source = files[file]
                if (!source) throw Error(`Missing ${name}/${file}`)
                return source
              })
            : [],
        },
      ]
    })
    return { folder, name, license, description, bin: Object.keys(bin), entries, uses: uses(manifest) }
  })
  const scripts = JSON.parse(read(`${template}/package.json`)).scripts
  const featureMap = read('docs/superpowers/features.md')
  const config = read('playwright.config.ts')
  for (const path of ['public/screens/hud.json', 'messages/en.json', 'AGENTS.md']) read(`${template}/${path}`)
  if (!sources.list('framework', `${template}/public`).includes('config'))
    throw Error('Missing starter config')
  return {
    sources: { framework: sources.commit('framework'), examples: sources.commit('examples'), npm },
    examplesInRepository: sources
      .list('examples', 'examples/core')
      .filter((slug) => slug !== 'shared')
      .map((slug) => {
        const { name, size } = JSON.parse(
          sources.read('examples', `examples/core/${slug}/public/automata.json`),
        )
        return { slug, name, size }
      }),
    packages,
    samples: manifests
      .filter((one) => one.manifest.private)
      .map(({ folder, manifest }) => ({ folder, uses: uses(manifest) })),
    yard: JSON.parse(read(`${template}/public/content/yard.json`)).objects,
    languages: sources.list('framework', 'packages/shell/messages').map((file) => file.replace('.json', '')),
    extensions:
      packages
        .find((one) => one.folder === 'extensions')
        ?.entries.filter((one) => !/^\.\/(ui|catalog)/.test(one.path))
        .map((one) => one.path.slice(2)) ?? [],
    commands: Object.keys(scripts),
    mcpTools: [...read('packages/tools/src/commands/builtins.ts').matchAll(/tool: '([^']+)'/g)].map((match) =>
      String(match[1]),
    ),
    skills: sources.list('framework', `${template}/.agents/skills`).map((name) => ({
      name,
      use: /^description: (.+)$/m.exec(read(`${template}/.agents/skills/${name}/SKILL.md`))?.[1] ?? '',
    })),
    skills3D: sources.list('framework', `${template}-3d/.agents/skills`),
    mcp: sources.list('framework', template).includes('.mcp.json'),
    featureRows: featureMap.match(/^\| [A-Z]/gm)?.length ?? 0,
    featureGroups: featureMap.match(/^## /gm)?.length ?? 0,
    frameworkEngines: [
      'Node',
      ...(/chromium/i.test(config) ? ['Chromium'] : []),
      ...(/webkit/i.test(config) ? ['WebKit'] : []),
    ],
  }
}
