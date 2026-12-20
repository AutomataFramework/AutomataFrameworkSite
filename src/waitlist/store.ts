import type { Db } from './db.ts'
import { hashToken } from './tokens.ts'

const WAITING_FOR = 7 * 24 * 60 * 60 * 1000
const dayOf = (time: number) => new Date(time).toISOString().slice(0, 10)
/** Deletes what is past its time: unconfirmed rows after 7 days, and the limits' counts after their day. */
export async function cleanUp(db: Db, now: number): Promise<void> {
  const today = dayOf(now)
  await db
    .prepare("DELETE FROM signups WHERE status = 'waiting' AND created_at < ?")
    .bind(now - WAITING_FOR)
    .run()
  await db.prepare('DELETE FROM sends WHERE day < ?').bind(today).run()
  await db.prepare('DELETE FROM senders WHERE day < ?').bind(today).run()
}

/** Whether a confirm link still works, without using it up: the page shows its button only when it does. */
export async function canConfirm(db: Db, now: number, token: string): Promise<boolean> {
  const row = await db
    .prepare(
      "SELECT 1 AS ok FROM signups WHERE confirm_hash = ? AND status = 'waiting' AND confirm_expires > ?",
    )
    .bind(await hashToken(token), now)
    .first()
  return row !== null
}

/** Uses up a confirm link. False when it was used, is too old, or never existed. */
export async function confirm(db: Db, now: number, token: string): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE signups SET status = 'joined', joined_at = ?2, confirm_hash = NULL, confirm_expires = NULL
       WHERE confirm_hash = ?1 AND status = 'waiting' AND confirm_expires > ?2`,
    )
    .bind(await hashToken(token), now)
    .run()
  return result.meta.changes === 1
}

/** Deletes the row the leave link belongs to. Leaving twice is the same as leaving once. */
export async function leave(db: Db, token: string): Promise<void> {
  await db
    .prepare('DELETE FROM signups WHERE leave_hash = ?')
    .bind(await hashToken(token))
    .run()
}
