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
    /** What it depends on, with the version each manifest names. Peers count. */
    uses: Record<string, string>
  }[]
  /** Folders that are never published: games made with the packages. */
  samples: { folder: string; uses: Record<string, string> }[]
  extensions: string[]
  commands: string[]
  mcpTools: string[]
  skills: { name: string; use: string }[]
  /** The skills of the 3D starter. */
  skills3D: string[]
  mcp: boolean
  featureRows: number
  featureGroups: number
  frameworkEngines: string[]
  /** Where things stand in the 2D starter, from its public/content/yard.json. */
  yard: { id: string; position2D: { x: number; y: number } }[]
}
