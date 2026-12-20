import { WorkerEntrypoint } from 'cloudflare:workers'
import type { Db } from '../../src/waitlist/db.ts'
import { cleanUp } from '../../src/waitlist/store.ts'

interface Env {
  DB: Db
}

export default class Mailer extends WorkerEntrypoint<Env> {
  override async fetch(): Promise<Response> {
    return new Response(null, { status: 404 })
  }

  async scheduled(): Promise<void> {
    await cleanUp(this.env.DB, Date.now())
  }
}
