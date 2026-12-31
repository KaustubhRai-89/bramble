// Backup credentials across a change of the vault's key (docs/vault-key-rotation.md): opened while
// the old key is loaded, sealed again under the new one, and put back once the vault is written.

import {
	applyResealed,
	type BackupMetaStore,
	type BackupTargetConfig,
	backupTargetsKeyFor,
	credsAreOsHeld,
	FOREIGN_CREDS_ERROR,
	openSealedSecrets,
	type Resealed,
	type WrappedCreds,
} from "./config";

type Store = Pick<BackupMetaStore, "getMeta" | "setMeta">;
type Opened = { vaultId: string; id: string; from: WrappedCreds; plaintext: string };
export type RekeyedCreds = Map<string, Resealed>;

const targetsOf = async (store: Store, vaultId: string) =>
	(await store.getMeta<BackupTargetConfig[]>(backupTargetsKeyFor(vaultId))) ?? [];

/**
 * Every credential the loaded key opens, in every vault's list: a target carried over from the
 * device-global list can hold this vault's in another's. Ones a backup would refuse are left out:
 * sealed again, a copy put back would no longer be known as one (old-form-creds.ts).
 */
export async function openCredsToRekey(
	store: Store,
	vaultIds: readonly string[],
	open: (creds: WrappedCreds) => Promise<string>,
): Promise<Opened[]> {
	const opened: Opened[] = [];
	for (const vaultId of vaultIds) {
		for (const t of await targetsOf(store, vaultId)) {
			if (credsAreOsHeld(t.creds)) continue;
			try {
				const plaintext = await open(t.creds);
				if (openSealedSecrets(plaintext, t).legacy) continue;
				opened.push({ vaultId, id: t.id, from: t.creds, plaintext });
			} catch {
				// Another vault's, or for another address.
			}
		}
	}
	return opened;
}

export async function sealRekeyedCreds(
	opened: readonly Opened[],
	seal: (plaintext: string) => Promise<WrappedCreds>,
): Promise<RekeyedCreds> {
	const sealed: RekeyedCreds = new Map();
	for (const { vaultId, id, from, plaintext } of opened) {
		const { iv, ciphertext } = await seal(plaintext);
		const list: Resealed = sealed.get(vaultId) ?? new Map();
		sealed.set(vaultId, list.set(id, { from, to: { iv, ciphertext } }));
	}
	return sealed;
}

/** Put them in place. Credentials changed since they were opened stay as they are. */
export async function putRekeyedCreds(store: Store, sealed: RekeyedCreds): Promise<void> {
	for (const [vaultId, list] of sealed) {
		const before = await targetsOf(store, vaultId);
		const after = applyResealed(before, list).map((t, i) =>
			// A run can meet the new key before this, and fail on the old credentials.
			t !== before[i] && t.lastError === FOREIGN_CREDS_ERROR
				? { ...t, lastError: undefined, failures: undefined, failedAt: undefined }
				: t,
		);
		await store.setMeta(backupTargetsKeyFor(vaultId), after);
	}
}
