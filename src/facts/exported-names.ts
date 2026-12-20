import { posix } from 'node:path'
import { parseSync } from 'vite'

export function exportedNames(entry: string, read: (path: string) => string): string[] {
  const seen = new Set<string>()
  const names = new Set<string>()
  function visit(path: string) {
    if (seen.has(path)) return
    seen.add(path)
    const parsed = parseSync(path, read(path))
    if (parsed.errors.length) throw Error(`Cannot parse ${path}`)
    const unknown = () => new Error(`Unknown export in ${path}`)
    for (const node of parsed.program.body) {
      if (node.type === 'ExportAllDeclaration') {
        if (node.exported) {
          names.add(node.exported.type === 'Identifier' ? node.exported.name : node.exported.value)
          continue
        }
        if (!node.source.value.startsWith('.')) throw unknown()
        let next = posix.join(posix.dirname(path), node.source.value).replace(/\.(js|ts)$/, '')
        if (path.endsWith('.d.ts')) next = `${next.replace(/\.d$/, '')}.d`
        visit(`${next}.ts`)
      } else if (node.type === 'ExportNamedDeclaration') {
        for (const specifier of node.specifiers) {
          const name = specifier.exported
          names.add(name.type === 'Identifier' ? name.name : name.value)
        }
        const declaration = node.declaration
        if (!declaration) continue
        if (declaration.type === 'VariableDeclaration') {
          for (const { id } of declaration.declarations) {
            if (id.type !== 'Identifier') throw unknown()
            names.add(id.name)
          }
        } else if ('id' in declaration && declaration.id?.type === 'Identifier')
          names.add(declaration.id.name)
        else throw unknown()
      } else if (node.type.includes('Export')) throw unknown()
    }
  }
  visit(entry)
  return [...names].sort()
}
