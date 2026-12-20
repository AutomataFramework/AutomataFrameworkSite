import { defineConfig, type UserConfig } from 'vite'
import { checkClaims } from './src/facts/claims.ts'
import snapshot from './src/facts/facts.json' with { type: 'json' }
import { siteFacts } from './src/facts/site-facts.ts'
import { checkApi } from './src/site/api-list.ts'
import { renderPage } from './src/site/chrome.ts'
import { ENGINES } from './src/site/engines.ts'
import { plainText } from './src/site/llms.ts'
import { ROUTES } from './src/site/routes.ts'

import { searchIndex } from './src/site/search.ts'

const facts = siteFacts(snapshot, ENGINES)
const config: UserConfig = defineConfig({
  define: { __SITE_SEARCH__: JSON.stringify(searchIndex(ROUTES)) },
  plugins: [
    {
      name: 'site',
      buildStart() {
        checkClaims(facts)
        checkApi(facts)
      },
      generateBundle() {
        for (const [fileName, source] of Object.entries(plainText(facts)))
          this.emitFile({ type: 'asset', fileName, source })
        this.emitFile({
          type: 'asset',
          fileName: 'version.txt',
          source: `${process.env.SITE_COMMIT ?? 'local'}\n`,
        })
      },
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          const route = ROUTES.find((one) => `/${one.file}` === context.path)
          if (!route) throw Error(`Unregistered page ${context.path}`)
          return renderPage(html, route, facts)
        },
      },
    },
  ],
  build: { assetsInlineLimit: 0, rollupOptions: { input: ROUTES.map((route) => route.file) } },
})
export default config
