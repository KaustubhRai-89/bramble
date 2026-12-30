/** @vitest-environment happy-dom */
// Two windows of one app on one vault, one of them changing its key. The key loaded is the app's, so
// it changes under both at once, while the other still holds what it read under the old one.

import { act, cleanup, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Platform } from "../context/PlatformContext";
import type { EntriesPayload } from "../sync";
import { encodePairingCode } from "../sync/enrollment";
import { groupFingerprint } from "../sync/former-groups";
import { fakeVaultCrypto } from "../test/fake-vault-crypto";
import { fileRecord } from "../test/vault-fixtures";
import { mountVault } from "../test/vault-harness";
import { bytesToBase64 } from "../util/bytes";
import { buildVaultBytes, wrapPasswordSlot } from "../vault/build-vault";
import { createEntriesBlobStore } from "../vault/entries-blob";
import { browserBackend, setWebauthnBackend } from "../vault/webauthn-ceremony";
import { decodeVaultBlob } from "../vault-format";
import type { EntryData, VaultActions } from "./useVault";

afterEach(() => {
	cleanup();
	setWebauthnBackend(browserBackend);
});

const PW = "the password";
const OLD_GROUP = "b2xkLWdyb3Vw";
const NEW_GROUP = "bmV3LWdyb3Vw";
const note = (name: string): EntryData => ({ type: "note", name });

/** Holds one call until let go, and says when it is waiting. */
function gate() {
	let reached = () => {};
	let open = () => {};
	const waiting = new Promise<void>((resolve) => {
		reached = resolve;
	});
	const opened = new Promise<void>((resolve) => {
		open = resolve;
	});
	return {
		waiting,
		open,
		pass: async () => {
			reached();
			await opened;
		},
	};
}

/** A vault with a conflict and an attachment, in a sync group, open in two windows. */
async function twoWindows() {
	const crypto = fakeVaultCrypto();
	// The group's vault, whose key another device changed: what Pair again brings.
	await crypto.generateVek();
	const theirs = await buildVaultBytes(crypto, [await wrapPasswordSlot(crypto, PW)], {
		entries: [],
		tombstones: [],
	});

	const meta = new Map<string, unknown>();
	let file: Uint8Array | null = null;
	let quarantine: string | null = null;
	const storage = {
		getMeta: async (k: string) => meta.get(k),
		setMeta: async (k: string, v: unknown) => void meta.set(k, structuredClone(v)),
		removeMeta: async (k: string) => void meta.delete(k),
		hasVaultHandle: async () => file !== null,
		readVaultBlob: async () => file!,
		writeVaultBlob: async (bytes: Uint8Array) => {
			file = bytes;
		},
		restoreVaultFromBackup: async () => false,
		readQuarantine: async () => quarantine,
		writeQuarantine: async (json: string) => {
			quarantine = json;
		},
	};
	const listeners = new Set<(e: unknown) => void>();
	const shell = {
		resetSyncState: async () => {},
		setActiveVault: async () => {},
		getActiveVault: async () => null,
		onSyncStatus: () => () => {},
		flushPendingCornerCapture: async () => false,
		stopSyncSpike: async () => {},
		syncNow: async () => {},
		syncDevicePublicKey: async () => "cHVi",
		onSyncEvent: (cb: (e: unknown) => void) => {
			listeners.add(cb);
			return () => listeners.delete(cb);
		},
		startEnrollJoin: async () => {
			queueMicrotask(() => {
				for (const cb of [...listeners])
					cb({
						kind: "joined",
						vaultBlobB64: bytesToBase64(theirs),
						roster: { devices: [], revoked: [] },
					});
			});
		},
	};

	/** A window: its own memory, and what is done to it before it opens entries or seals a file. */
	const open = () => {
		const hold: { entries?: () => Promise<void>; file?: () => Promise<void> } = {};
		const once = async (at: keyof typeof hold) => {
			const run = hold[at];
			delete hold[at];
			await run?.();
		};
		let changedElsewhere = () => {};
		const platform = {
			target: "chromium",
			storage,
			shell,
			crypto: {
				...crypto,
				onExternalChange: (cb: () => void) => {
					changedElsewhere = cb;
					return () => {};
				},
				decryptEntries: async (ps: Parameters<typeof crypto.decryptEntries>[0]) => {
					await once("entries");
					return crypto.decryptEntries(ps);
				},
			},
			files: {
				forVault: () => ({
					blobs: { has: async () => true },
					sealer: {
						...crypto.sealer,
						seal: async (...args: Parameters<typeof crypto.sealer.seal>) => {
							const sealed = await crypto.sealer.seal(...args);
							await once("file");
							return sealed;
						},
					},
				}),
			},
			autofill: { clearIndex: async () => {}, setIndex: async () => {} },
			clipboard: {},
		} as unknown as Platform;
		return { ...mountVault(platform), hold, reload: () => changedElsewhere() };
	};

	const first = open();
	await waitFor(() => expect(first.state().ready).toBe(true));
	await act(async () => void (await first.actions().createVault(PW)));
	const id = first.registry().activeId!;
	meta.set(`sync.group:${id}`, { groupKey: OLD_GROUP, roster: { devices: [], revoked: [] } });

	const store = createEntriesBlobStore({
		crypto,
		storage,
		readDecodedBlob: async () => ({ blob: decodeVaultBlob(file!) }),
	});
	const at = (wall: number, node: string) => ({ wall, counter: 0, node });
	const version = async (entry: string, name: string, node: string) => ({
		id: entry,
		...(await crypto.encryptEntry(JSON.stringify(note(name)))),
		hlc: at(1, node),
		vv: { [node]: at(1, node) },
	});
	const scan = await crypto.sealer.seal(
		{ kind: "bytes", bytes: new Uint8Array(1) },
		{ name: "scan.pdf", mime: "application/pdf" },
	);
	await store.writeEntriesBlob({
		entries: [await version("bank", "Bank", "x"), await version("mail", "Mail", "x")],
		conflicts: [await version("bank", "Bank, elsewhere", "w")],
		tombstones: [],
		files: [fileRecord({ id: "scan", entryId: "mail", ...scan.file })],
	});
	const second = open();
	await act(async () => first.reload());
	for (const w of [first, second])
		await waitFor(() => expect(w.state().entries.map((e) => e.name)).toEqual(["Bank", "Mail"]));

	return {
		first,
		second,
		/** The file's versions and attachments by name, null for one the key loaded now can't open. */
		stored: async () => {
			const p: EntriesPayload = await store.readEntriesPayload();
			const versions = await crypto.decryptEntries([...p.entries, ...(p.conflicts ?? [])]);
			const names = (p.files ?? []).map((f) =>
				crypto.sealer.describe(f).then(
					(m) => m.name,
					() => null,
				),
			);
			return {
				versions: versions.map((json) => (json === null ? null : JSON.parse(json).name)).sort(),
				files: (await Promise.all(names)).sort(),
			};
		},
		setAside: () => JSON.parse(quarantine ?? "[]") as unknown[],
	};
}

const CHANGES: [string, (actions: () => VaultActions) => Promise<unknown>][] = [
	["Rotate secret", (actions) => actions().rotateSecret(PW)],
	[
		"Pair again",
		async (actions) =>
			actions().pairAgain(
				encodePairingCode({
					v: 1,
					groupKey: NEW_GROUP,
					inviterPub: "cHVi",
					psk: "cHNr",
					relay: "wss://relay.example",
					was: [await groupFingerprint(OLD_GROUP)],
				}),
				PW,
			),
	],
];

/** A way in added by a window, which gives back how it unlocks. */
const WAYS_IN: [string, (actions: () => VaultActions) => Promise<() => Promise<void>>][] = [
	[
		"emergency code",
		async (actions) => {
			const code = await actions().generateRecoveryCode();
			return () => actions().unlockWithRecoveryCode(code);
		},
	],
	[
		"security key",
		async (actions) => {
			const answer = {
				rawId: new Uint8Array([9]),
				prfFirst: new Uint8Array(32).fill(1),
				uv: true,
				synced: false,
			};
			setWebauthnBackend({ create: async () => answer, get: async () => answer });
			await actions().registerWebauthnKey("Key", "securityKey", { password: PW });
			return () => actions().unlockWithWebauthnKey();
		},
	],
];

const VERSIONS = ["Bank", "Bank, elsewhere", "Mail"];

describe.each(CHANGES)("%s in one window", (_name, changeKey) => {
	/** The other window adds a way in while the key is being changed: that gets as far as it can
	 * before its turn to write. */
	async function meanwhile<T>(add: (actions: () => VaultActions) => Promise<T>) {
		const v = await twoWindows();
		const changing = gate();
		v.first.hold.entries = changing.pass;
		const change = changeKey(v.first.actions);
		await changing.waiting;
		const done = add(v.second.actions);
		await new Promise((r) => setTimeout(r));
		await act(async () => {
			changing.open();
			await change;
			await done.catch(() => {});
		});
		const opensWith = async (unlock: () => Promise<void>) => {
			await act(() => v.second.actions().lock());
			await act(unlock);
			return v.second.state().entries.map((e) => e.name);
		};
		return { ...v, done, opensWith };
	}

	it("shows another that was reading the vault all of it, and sets nothing aside", async () => {
		const v = await twoWindows();
		const reading = gate();
		v.second.hold.entries = reading.pass;
		v.second.reload();
		await reading.waiting;
		await act(async () => void (await changeKey(v.first.actions)));
		await act(async () => reading.open());

		await waitFor(() =>
			expect(v.second.state().entries.map((e) => e.name)).toEqual(["Bank", "Mail"]),
		);
		expect(v.setAside()).toEqual([]);
		expect(await v.stored()).toEqual({ versions: VERSIONS, files: ["scan.pdf"] });
	});

	it("loses nothing to a save another makes from what it read before", async () => {
		const v = await twoWindows();
		await act(async () => void (await changeKey(v.first.actions)));
		await act(() => v.second.actions().touchEntry("mail"));
		expect(await v.stored()).toEqual({ versions: VERSIONS, files: ["scan.pdf"] });

		await act(() => v.second.actions().renameFile("scan", "renamed.pdf"));
		await act(() => v.second.actions().updateEntry("mail", note("Mail, edited")));
		expect(await v.stored()).toEqual({
			versions: ["Bank", "Bank, elsewhere", "Mail, edited"],
			files: ["renamed.pdf"],
		});
		expect(await v.second.actions().readConflictVersions("bank")).toHaveLength(1);
	});

	it("turns down a file another was attaching, which can be attached again", async () => {
		const v = await twoWindows();
		const photo = {
			source: { kind: "bytes" as const, bytes: new Uint8Array(1) },
			name: "photo.jpg",
			mime: "image/jpeg",
			entryId: "mail",
		};
		const sealing = gate();
		v.second.hold.file = sealing.pass;
		const attaching = v.second.actions().attachFile(photo);
		const refused = vi.fn();
		attaching.catch(refused);
		await sealing.waiting;
		await act(async () => void (await changeKey(v.first.actions)));
		await act(async () => {
			sealing.open();
			await attaching.catch(() => {});
		});
		expect(refused.mock.calls[0]?.[0]?.message).toMatch(/^Not saved\./);
		expect(await v.stored()).toEqual({ versions: VERSIONS, files: ["scan.pdf"] });

		await act(async () => void (await v.second.actions().attachFile(photo)));
		expect(await v.stored()).toEqual({ versions: VERSIONS, files: ["photo.jpg", "scan.pdf"] });
	});

	it.each(WAYS_IN)(
		"leaves a new %s another is adding one that opens the vault",
		async (_way, add) => {
			const v = await meanwhile(add);
			expect(await v.opensWith(await v.done)).toEqual(["Bank", "Mail"]);
		},
	);

	it("turns down a master password another is changing, and the one before still opens the vault", async () => {
		const v = await meanwhile((actions) => actions().changeMasterPassword("a new password", PW));
		await expect(v.done).rejects.toThrow(/^Not saved\./);
		expect(await v.opensWith(() => v.second.actions().unlock(PW))).toEqual(["Bank", "Mail"]);
	});
});
