import facts from '../../facts/facts.json' with { type: 'json' }
import { tools } from '../pages/tools.ts'
import { command, mcpTool } from './checked.ts'
import type { Section } from './guides.ts'

export const agents: Section[] = [
  {
    paragraphs: [
      'Put instructions that matter to your game in AGENTS.md. For example, tell your helper which level to try after changing how far a player can jump.',
    ],
  },
  {
    id: 'skills',
    title: 'Which skill should my helper open?',
    short: 'Pick a skill',
    paragraphs: [
      `The starter points to ${facts.skills.length} short guides in .agents/skills/. Pick the question that fits the change.`,
    ],
    items: facts.skills.map(({ name, use }) => `${name}: ${use}`),
  },
  {
    id: 'tools',
    title: 'Run the same tools from your terminal',
    short: 'Tools and MCP',
    paragraphs: [
      `After npm install, an agent can use .mcp.json to find the ${facts.mcpTools.length} tools. Match the command on the left to the MCP name on the right.`,
      'Ask before deleting files, adding packages or sharing the game. The link tool makes the whole folder public.',
    ],
    blocks: [
      {
        kind: 'panel',
        title: 'Starter commands and MCP names',
        language: 'listing',
        lines: tools.map((one) => `${command(one.command).padEnd(20)} ${mcpTool(one.tool)}`),
      },
    ],
  },
  {
    id: 'restore',
    title: 'Keep your rules when you restore skills',
    short: 'Restore skills',
    paragraphs: [
      `Run ${command('check')} after each change. If a skill is missing or changed, run ${command('check')} -- --fix to put the framework’s skills back in both skills folders. Your edits to AGENTS.md stay in place.`,
    ],
  },
]
