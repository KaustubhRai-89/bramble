// Backups that need a second factor, made and opened with the real crypto.

import type { CryptoAdapter } from "@core/adapters/crypto";
import type { SlotMarkAdapter } from "@core/adapters/slot-marks";
import { type AttachmentListCache, type BackupPlan, planBackup } from "@core/backup/archive";
import type { BackupKey } from "@core/backup/open-with";
import { checkBackupKey, readPickedBackup } from "@core/backup/restore";
import {
	backupProtection,
	keepBackupSlots,
	keptSlotsKeyFor,
	keptSlotsStore,
} from "@core/backup/two-factor";
import { bytesSource } from "@core/backup/zip";
import { clearOverrides, setOverride } from "@core/dev-flags";
import type { EntryData } from "@core/hooks/useVault";
import { memoryBlobStore } from "@core/test/memory-blob-store";
import { base64ToBytes, bytesToBase64 } from "@core/util/bytes";
import { keyFileLine, keyFileText, makeKeyFileCode } from "@core/vault/key-file";
import { slotsForNewPassword } from "@core/vault/two-factor";
import {
	BACKUP_TWO_FACTOR,
	type FactorRecord,
	newFactorSetting,
	readFactors,
	sealBackupSwitch,
	sealFactor,
	sealFactorRemoval,
} from "@core/vault/two-factor-records";
import { securityKeyParams } from "@core/vault/two-factor-slot";
import {
	decodeVaultBlob,
	encodeVaultBlob,
	SLOT_KIND_RECOVERY,
	SLOT_KIND_TWO_FACTOR,
	type VaultBlob,
} from "@core/vault-format";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { type MemoryStorage, memoryStorage } from "../testing/memory-storage";
import { wasmCrypto } from "../testing/wasm-crypto";
import { VaultSession } from "./session";

const PASSWORD = "correct horse battery 9!Xq";
const NEW_PASSWORD = "a new password 5!Pp";

let crypto: CryptoAdapter;
beforeAll(async () => {
	crypto = await wasmCrypto();
});
beforeEach(() => {
	setOverride("twoFactor", true);
});
afterEach(async () => {
	clearOverrides();
	await crypto.lock();
});

/** The desktop's credential store, which a program writing the app's files can't write. */
function credentialStore(): SlotMarkAdapter & { held: Map<string, string> } {
	const held = new Map<string, string>();
	return {
		held,
		get: async (id) => held.get(id) ?? null,
		set: async (id, value) => void held.set(id, value),
		remove: async (id) => void held.delete(id),
	};
}

/** An open vault on one device, and what a backup of it needs. */
async function device(opts: { keys?: SlotMarkAdapter } = {}) {
	const storage: MemoryStorage = memoryStorage();
	const session = new VaultSession(storage, crypto);
	const { vault, emergencyCode } = await session.create("Mine", PASSWORD);
	await session.add({ type: "note", name: "Kept", notes: "n" } as EntryData);
	const deps = { meta: storage, crypto, keys: opts.keys };
	const listed: { value: Awaited<ReturnType<AttachmentListCache["get"]>> } = { value: null };
	const listCache: AttachmentListCache = {
		get: async () => listed.value,
		set: async (list) => {
			listed.value = list;
		},
	};
	const file = () => storage.readVaultBlob(vault.id);
	const set = (name: string, value: unknown) => session.setSetting(name, value);
	return {
		storage,
		session,
		deps,
		emergencyCode,
		listed,
		id: vault.id,
		file,
		set,
		async addFactor(record: FactorRecord): Promise<string> {
			const name = newFactorSetting();
			await set(name, await sealFactor(crypto, name, record));
			return name;
		},
		turnOn: async () => set(BACKUP_TWO_FACTOR, await sealBackupSwitch(crypto, true)),
		keep: async (password = PASSWORD) =>
			keepBackupSlots(deps, vault.id, decodeVaultBlob(await file()), session.settings(), password),
		plan: async (): Promise<BackupPlan> =>
			planBackup({
				vault: await file(),
				blobs: memoryBlobStore().store,
				decryptWithVek: (iv, ct) => crypto.decryptWithVek(iv, ct),
				listCache,
				protection: backupProtection(deps, vault.id),
			}),
	};
}

async function bytesOf(plan: BackupPlan): Promise<Uint8Array> {
	const body = await plan.body();
	return body.read(0, body.size);
}
const kinds = (blob: VaultBlob) => blob.slots.map((s) => s.kind);

/** Whether a restore opens these bytes with `key`. Rejects with why, for a factor turned down. */
async function opens(bytes: Uint8Array, key: BackupKey): Promise<boolean> {
	const read = await readPickedBackup(bytesSource(bytes));
	if (!read.ok) throw new Error(read.reason);
	return (await checkBackupKey(crypto, read.picked, key)) !== false;
}

const about = { label: "", addedAt: 1 };
async function keyFile(addedAt = 1): Promise<{ record: FactorRecord; text: string }> {
	const code = await makeKeyFileCode();
	return { record: { kind: "key-file", code, label: "", addedAt }, text: keyFileText(code) };
}
const withFile = (text: string, password = PASSWORD): BackupKey => ({
	password,
	factor: { kind: "key-file", text },
});

describe("a key file made here", () => {
	it("reads back from its text, its QR code and its code typed in", async () => {
		const code = await makeKeyFileCode();
		const typed = code.toLowerCase().replaceAll("-", " ").replaceAll("0", "o");
		const read = await Promise.all(
			[keyFileText(code), keyFileLine(code), code, typed].map((text) => crypto.readKeyFile(text)),
		);
		for (const file of read) expect(file).toEqual(read[0]);
		expect(read[0]).toMatchObject({ found: "ok", keyId: code.slice(0, 4) });
		expect(base64ToBytes(read[0]!.secret)).toHaveLength(32);
	});
});

describe("a backup that needs a second factor", () => {
	it("opens with both, or the emergency code, and with neither half alone", async () => {
		const d = await device();
		const { record, text } = await keyFile();
		await d.addFactor(record);
		await d.turnOn();
		await d.keep();
		const backup = await bytesOf(await d.plan());

		expect(kinds(decodeVaultBlob(backup))).toEqual([SLOT_KIND_RECOVERY, SLOT_KIND_TWO_FACTOR]);
		expect(await opens(backup, withFile(text))).toBe(true);
		expect(await opens(backup, { emergencyCode: d.emergencyCode })).toBe(true);
		expect(await opens(backup, { password: PASSWORD })).toBe(false);
		expect(await opens(backup, withFile(text, "wrong"))).toBe(false);
		await expect(opens(backup, withFile((await keyFile()).text))).rejects.toThrow(/other-key-file/);
	});

	it("carries the vault's own entries, byte for byte, and counts as changed", async () => {
		const d = await device();
		const before = await d.plan();
		await d.addFactor((await keyFile()).record);
		await d.turnOn();
		await d.keep();
		const plan = await d.plan();
		const file = decodeVaultBlob(await d.file());
		const backup = decodeVaultBlob(await bytesOf(plan));
		expect(backup.entriesIv).toEqual(file.entriesIv);
		expect(backup.entriesCiphertext).toEqual(file.entriesCiphertext);
		expect(plan.fingerprint).not.toBe(before.fingerprint);
	});

	// New slots are new bytes, and would go up again after every unlock.
	it("stays the same file while nothing changed", async () => {
		const d = await device();
		await d.addFactor((await keyFile()).record);
		await d.turnOn();
		await d.keep();
		const { fingerprint } = await d.plan();
		await d.keep();
		expect((await d.plan()).fingerprint).toBe(fingerprint);
	});

	it("opens with the new master password after a change, and not the old one", async () => {
		const d = await device();
		const { record, text } = await keyFile();
		await d.addFactor(record);
		await d.turnOn();
		await d.keep();
		const blob = decodeVaultBlob(await d.file());
		const slots = await slotsForNewPassword(crypto, blob, NEW_PASSWORD);
		await d.storage.writeVaultBlob(encodeVaultBlob(slots.apply(blob)), d.id);

		expect((await d.plan()).blocked).toEqual({ reason: "two-factor", need: "password" });
		await d.keep(NEW_PASSWORD);
		const backup = await bytesOf(await d.plan());
		expect(await opens(backup, withFile(text, NEW_PASSWORD))).toBe(true);
		expect(await opens(backup, withFile(text))).toBe(false);
	});

	it("stops opening with a second factor once it is removed", async () => {
		const d = await device();
		const [lost, kept] = [await keyFile(1), await keyFile(2)];
		const name = await d.addFactor(lost.record);
		await d.addFactor(kept.record);
		await d.turnOn();
		await d.keep();
		expect(await opens(await bytesOf(await d.plan()), withFile(lost.text))).toBe(true);

		await d.set(name, await sealFactorRemoval(crypto, name));
		const backup = await bytesOf(await d.plan());
		await expect(opens(backup, withFile(lost.text))).rejects.toThrow(/other-key-file/);
		expect(await opens(backup, withFile(kept.text))).toBe(true);
	});

	it("takes a security key that answers anywhere, and leaves out one that doesn't", async () => {
		const d = await device();
		const key = (rpId: string, onlyHere = false, first = 1): FactorRecord => ({
			kind: "security-key",
			params: bytesToBase64(
				securityKeyParams({
					credentialId: new Uint8Array([first, 2, 3]),
					prfSalt: new Uint8Array(32).fill(7),
					pin: true,
					onlyHere,
					rpId,
				}),
			),
			secret: bytesToBase64(new Uint8Array(32).fill(first)),
			...about,
		});
		await d.addFactor(key("bramble.sh"));
		await d.addFactor(key("", false, 5));
		await d.addFactor(key("bramble.sh", true, 6));
		await d.turnOn();
		await d.keep();
		expect(await readFactors(crypto, d.session.settings())).toHaveLength(3);
		const backup = await bytesOf(await d.plan());
		expect(kinds(decodeVaultBlob(backup))).toEqual([SLOT_KIND_RECOVERY, SLOT_KIND_TWO_FACTOR]);
	});
});

describe("a backup that can't be protected", () => {
	const blocked = (need: "password" | "factor") => ({ reason: "two-factor", need });

	it("waits, with nothing to upload", async () => {
		const d = await device();
		await d.turnOn();
		expect((await d.plan()).blocked).toEqual(blocked("factor"));
		await d.addFactor((await keyFile()).record);
		const plan = await d.plan();
		expect(plan.blocked).toEqual(blocked("password"));
		await expect(plan.body()).rejects.toThrow(/second factor/);
	});

	it.each([
		[
			"were deleted",
			(d: { storage: MemoryStorage; id: string }) => {
				d.storage.meta.delete(keptSlotsKeyFor(d.id));
			},
		],
		[
			"were changed",
			(d: { storage: MemoryStorage; id: string }) => {
				const kept = d.storage.meta.get(keptSlotsKeyFor(d.id)) as { slots?: string[] };
				d.storage.meta.set(keptSlotsKeyFor(d.id), { ...kept, slots: [] });
			},
		],
	])("waits when the slots kept here %s", async (_, spoil) => {
		const d = await device({ keys: credentialStore() });
		await d.addFactor((await keyFile()).record);
		await d.turnOn();
		await d.keep();
		expect((await d.plan()).blocked).toBeUndefined();
		spoil(d);
		expect((await d.plan()).blocked).toEqual(blocked("password"));
	});

	// Another device's word never makes this one's backups weaker.
	it("stays on when the vault says it is off", async () => {
		for (const keys of [undefined, credentialStore()]) {
			const d = await device({ keys });
			await d.addFactor((await keyFile()).record);
			await d.turnOn();
			await d.keep();
			await d.set(BACKUP_TWO_FACTOR, await sealBackupSwitch(crypto, false));
			expect(kinds(decodeVaultBlob(await bytesOf(await d.plan())))).toContain(SLOT_KIND_TWO_FACTOR);
			d.storage.meta.delete(keptSlotsKeyFor(d.id));
			expect((await d.plan()).blocked).toEqual(keys ? blocked("password") : undefined);
			await crypto.lock();
		}
	});

	it("isn't turned on or off by a record nobody with the vault's key made", async () => {
		const d = await device();
		const sealed = await sealBackupSwitch(crypto, true);
		await d.set("some.other", sealed);
		await d.set(BACKUP_TWO_FACTOR, { on: true });
		expect((await d.plan()).blocked).toBeUndefined();
		const other = await sealFactor(crypto, "some.other", (await keyFile()).record);
		await d.set(newFactorSetting(), other);
		expect(await readFactors(crypto, d.session.settings())).toEqual([]);
	});
});

describe("while the vault is locked", () => {
	it("the desktop goes on making them from what it keeps", async () => {
		const d = await device({ keys: credentialStore() });
		const { record, text } = await keyFile();
		await d.addFactor(record);
		await d.turnOn();
		await d.keep();
		const { fingerprint } = await d.plan();
		await crypto.lock();
		const plan = await d.plan();
		expect(plan.fingerprint).toBe(fingerprint);
		expect(await opens(await bytesOf(plan), withFile(text))).toBe(true);
	});

	it("waits for the vault's own list to say so when it only came from another device", async () => {
		const d = await device({ keys: credentialStore() });
		await d.plan();
		await d.addFactor((await keyFile()).record);
		await d.turnOn();
		const { listed } = d;
		const stale = listed.value;
		await d.plan();
		await crypto.lock();
		expect((await d.plan()).blocked).toEqual({ reason: "two-factor", need: "password" });
		listed.value = stale;
		expect((await d.plan()).blocked).toEqual({ reason: "locked" });
	});

	it("without a credential store they wait for the unlock", async () => {
		const d = await device();
		await d.addFactor((await keyFile()).record);
		await d.turnOn();
		await d.keep();
		await d.plan();
		await crypto.lock();
		expect((await d.plan()).blocked).toEqual({ reason: "locked" });
	});
});

describe("another device of the same vault", () => {
	it("follows, once it is unlocked with its own password", async () => {
		const first = await device();
		const { record, text } = await keyFile();
		await first.addFactor(record);
		await first.turnOn();
		// Same key and entries, its own password and its own place to keep the slots.
		const theirs = "their own password 7!Qq";
		const blob = decodeVaultBlob(await first.file());
		const own = await slotsForNewPassword(crypto, blob, theirs);
		await first.storage.writeVaultBlob(encodeVaultBlob(own.apply(blob)), first.id);

		expect((await first.plan()).blocked).toEqual({ reason: "two-factor", need: "password" });
		await first.keep(theirs);
		expect(await opens(await bytesOf(await first.plan()), withFile(text, theirs))).toBe(true);
	});
});

describe("with the feature off", () => {
	it("reads no setting and asks no store, and the backup is the vault's own bytes", async () => {
		const keys = credentialStore();
		const d = await device({ keys });
		await d.addFactor((await keyFile()).record);
		await d.turnOn();
		setOverride("twoFactor", false);
		const get = vi.spyOn(keys, "get");
		const getMeta = vi.spyOn(d.storage, "getMeta");
		const opened = vi.spyOn(crypto, "decryptWithVek");
		await d.keep();
		expect(await bytesOf(await d.plan())).toEqual(await d.file());
		expect(get).not.toHaveBeenCalled();
		expect(getMeta).not.toHaveBeenCalled();
		// The attachment list, as before.
		expect(opened).toHaveBeenCalledTimes(1);
		opened.mockRestore();
	});
});

describe("the command-line app", () => {
	it("makes the slots with the password typed for the export", async () => {
		const d = await device();
		const typed = vi.fn(async () => PASSWORD);
		expect(await d.session.backup(typed)).toMatchObject({ twoFactor: false });
		expect(typed).not.toHaveBeenCalled();

		await d.turnOn();
		await expect(d.session.backup(typed)).rejects.toThrow(/second factor/);
		const { record, text } = await keyFile();
		await d.addFactor(record);
		const { bytes, twoFactor } = await d.session.backup(typed);
		expect(twoFactor).toBe(true);
		expect(await opens(bytes, withFile(text))).toBe(true);
		expect(await opens(bytes, { password: PASSWORD })).toBe(false);
		// What the apps keep is theirs: this one leaves nothing behind.
		expect(d.storage.meta.has(keptSlotsKeyFor(d.id))).toBe(false);
	});
});

describe("the slots a device keeps", () => {
	it("are read back as they were written, and forgotten whole", async () => {
		for (const keys of [undefined, credentialStore()]) {
			const d = await device({ keys });
			const store = keptSlotsStore(d.deps, d.id);
			expect(await store.read()).toEqual({ on: false, kept: null, closed: false });
			const kept = { madeFor: "id", slots: ["AA=="] };
			await store.write(kept);
			expect((await store.read()).kept).toEqual(kept);
			// Another vault's are not this one's.
			const mine = d.storage.meta.get(keptSlotsKeyFor(d.id));
			d.storage.meta.set(keptSlotsKeyFor("other"), mine);
			keys?.held.set("other", keys.held.get(d.id)!);
			expect((await keptSlotsStore(d.deps, "other").read()).kept).toBeNull();
			await store.forget();
			expect(await store.read()).toEqual({ on: false, kept: null, closed: false });
			await crypto.lock();
		}
	});
});
