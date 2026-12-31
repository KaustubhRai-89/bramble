// What a mailbox's rows and bodies count against its quota (docs/mailbox-service.md, "Entitlement").

import { type SQL, sql } from "drizzle-orm";
import type { AppDeps, Db } from "./app.ts";
import { HttpError } from "./auth.ts";
import { mailboxes } from "./schema.ts";

/** What each stored message, blob and want costs beyond its body: rows aren't free. Triggers count
 * these two into `mailboxes.held_bytes`, so changing one takes a migration. */
export const ROW_BYTES = 4096;
/** What each member a message or blob still waits for costs. */
export const DELIVERY_BYTES = 512;

/** The bytes the mailboxes `which` picks hold: bodies, rows and deliveries. */
export async function heldBytes(db: Db, which: SQL): Promise<number> {
	const row = await db
		.select({ total: sql<number>`coalesce(sum(${mailboxes.heldBytes}), 0)` })
		.from(mailboxes)
		.where(which)
		.get();
	return Number(row?.total ?? 0);
}

/** Refuses what doesn't fit. Adding nothing always does, so a full mailbox can still be tidied. */
export async function checkQuota(deps: AppDeps, mailboxId: string, adding: number): Promise<void> {
	if (adding <= 0) return;
	const { usedBytes, quotaBytes } = await deps.entitlement.usage(mailboxId);
	if (quotaBytes !== null && usedBytes + adding > quotaBytes) {
		throw new HttpError(507, "quota_exceeded");
	}
}
