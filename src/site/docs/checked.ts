import facts from '../../facts/facts.json' with { type: 'json' }

export function api(name: string) {
  if (
    !facts.packages.some((pkg) =>
      pkg.entries.some((entry) => entry.published?.includes(name) && entry.atCommit.includes(name)),
    )
  )
    throw Error(`Unknown or unpublished API name: ${name}`)
  return name
}

export function command(name: string) {
  if (!facts.commands.includes(name)) throw Error(`Unknown starter command: ${name}`)
  return `npm run ${name}`
}

export function mcpTool(name: string) {
  if (!facts.mcpTools.includes(name)) throw Error(`Unknown MCP tool: ${name}`)
  return name
}
