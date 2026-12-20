export interface Facts {
  sources: {
    /** Full commits on each repository's main. */
    framework: string
    examples: string
    /** The published version of each package, and the registry's integrity for it. */
    npm: Record<string, { version: string; integrity: string }>
  }
  /** Every example folder on Examples main, with its name and its game's size. */
  examplesInRepository: { slug: string; name: string; size: number[] }[]
  languages: string[]
  packages: {
    folder: string
    name: string
    description: string
    license: string
    bin: string[]
    /** Each entry point with the names it exports: at the recorded commit, and in the published version. */
    entries: { path: string; atCommit: string[]; published: string[] }[]
  }[]
  extensions: string[]
  commands: string[]
  mcpTools: string[]
  skills: { name: string; use: string }[]
  mcp: boolean
  featureRows: number
  featureGroups: number
  frameworkEngines: string[]
  /** The two real files the home page shows part of, whole, so a shown line can be checked. */
  shownFiles: Record<string, string>
}
