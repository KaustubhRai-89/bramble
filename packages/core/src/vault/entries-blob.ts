// The single reader/writer of the on-disk entries format for the adapter context
// (the React app and the mobile sync runtime). Outer-encrypts the EntriesPayload
// under the VEK, preserves the slot list, and encodes the vault blob — all the
// format knowledge lives here, behind a two-method interface, so EntryMutations,
// the sync-enrollment path, and the roster-sync VaultSyncPort can't each drift a
// copy. See CONTEXT.md (EntriesBlobStore). The extension *background* uses a
// different transport (offscreen IPC + a write-queue) and stays a separate writer.

import type { CryptoAdapter } from "../adapters/crypto";
import type { StorageAdapter } from "../adapters/storage";
import {
	decodeEntriesPayload,
	type EntriesPayload,
	emptyEntriesPayload,
	encodeEntriesPayload,
} from "../sync/entries-payload";
import { base64ToBytes, bytesToBase64 } from "../util/bytes";
import { encodeVaultBlob, type VaultBlob } from "../vault-format";

export interface EntriesBlobDeps {
	crypto: Pick<CryptoAdapter, "encryptWithVek" | "decryptWithVek">;
	storage: Pick<StorageAdapter, "writeVaultBlob">;
	/** The current decoded vault blob (for the slot list + outer ciphertext). */
	readDecodedBlob: () => Promise<{ blob: VaultBlob }>;
}

export interface EntriesBlobStore {
	/** Decrypt the on-disk entries payload (empty for a fresh vault). */
	readEntriesPayload(): Promise<EntriesPayload>;
	/** Encrypt + write an entries payload under the VEK, preserving the slot list.
	 * Does not touch the autofill index or any in-memory state. Rejects, writing nothing, when the
	 * loaded VEK can't open the entries already on disk: a file whose slots and entries are under
	 * different keys opens with no password or recovery code (issue #27). That costs a decrypt per
	 * write, about 20 ms at 2,000 logins. */
	writeEntriesBlob(
		payload: EntriesPayload,
		options?: {
			/** Whether the key loaded now opens what the caller sealed for this write. Asked once that
			 * key is known to be the file's, and a no writes nothing. */
			opensSealed?: () => Promise<boolean>;
			/** Handed the entries ciphertext once it is on disk. */
			onWritten?: (entriesCiphertext: Uint8Array) => void;
		},
	): Promise<void>;
}

/** Whether the key loaded now opens this file's entries. A file that never held any passes: nothing
 * in it can tell. */
export async function loadedKeyFits(
	crypto: Pick<CryptoAdapter, "decryptWithVek">,
	blob: VaultBlob,
): Promise<boolean> {
	if (blob.entriesCiphertext.length === 0) return true;
	return crypto
		.decryptWithVek(bytesToBase64(blob.entriesIv), bytesToBase64(blob.entriesCiphertext))
		.then(
			() => true,
			() => false,
		);
}

export function createEntriesBlobStore({
	crypto,
	storage,
	readDecodedBlob,
}: EntriesBlobDeps): EntriesBlobStore {
	return {
		async readEntriesPayload() {
			const { blob } = await readDecodedBlob();
			if (blob.entriesCiphertext.length === 0) return emptyEntriesPayload();
			const json = await crypto.decryptWithVek(
				bytesToBase64(blob.entriesIv),
				bytesToBase64(blob.entriesCiphertext),
			);
			return decodeEntriesPayload(json);
		},
		// Order is load-bearing: read, then seal, then verify, then write. The slot list and the key
		// that seals are two snapshots, and a key change whose window closed can load its key between
		// them (docs/vault-key-rotation.md). The key only changes that way during a save, so one that
		// still opens the old entries once the new ones are sealed is the one that sealed them. What
		// the caller sealed before that is asked about: the key change's own key may have been loaded
		// then, and an unlock have put the file's back since.
		async writeEntriesBlob(payload, { opensSealed, onWritten } = {}) {
			const { blob } = await readDecodedBlob();
			const { iv, ciphertext } = await crypto.encryptWithVek(encodeEntriesPayload(payload));
			if (!(await loadedKeyFits(crypto, blob)) || (await opensSealed?.()) === false) {
				// The loaded key can't open what's already there, so it isn't this vault's key.
				// Abort before writing: a bad write here is unrecoverable, and refusing costs one
				// dropped write (a save says so, and a peer sends its merge again).
				throw new Error(
					"Refusing to write: the loaded key doesn't match this vault's existing entries.",
				);
			}
			const entriesCiphertext = base64ToBytes(ciphertext);
			await storage.writeVaultBlob(
				encodeVaultBlob({
					slots: blob.slots,
					entriesIv: base64ToBytes(iv),
					entriesCiphertext,
				}),
			);
			onWritten?.(entriesCiphertext);
		},
	};
}
