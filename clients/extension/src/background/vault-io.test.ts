import { withVaultWriteLock } from "@core/vault/write-lock";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { getPlatformInfo, sendToOffscreen, written } = vi.hoisted(() => ({
	getPlatformInfo: vi.fn(async () => ({})),
	sendToOffscreen: vi.fn(),
	written: [] as unknown[],
}));

vi.mock("../platform-api", () => ({ api: { runtime: { getPlatformInfo } } }));
vi.mock("./offscreen-client", () => ({ sendToOffscreen }));
vi.mock("../storage", () => ({
	extensionStorage: {
		readVaultBlob: async () => new Uint8Array(),
		writeVaultBlob: async (blob: unknown) => void written.push(blob),
		getMeta: async () => undefined,
		setMeta: async () => {},
	},
}));
vi.mock("@core/vault-format", async (importOriginal) => ({
	...(await importOriginal<object>()),
	decodeVaultBlob: () => ({
		slots: [],
		entriesIv: new Uint8Array(),
		entriesCiphertext: new Uint8Array([1]),
	}),
	encodeVaultBlob: () => new Uint8Array([9]),
}));

import { changeVaultEntries } from "./vault-io";

/** The key loaded, and the one the vault's entries are under. */
let loaded = "own";
beforeEach(() => {
	loaded = "own";
	written.length = 0;
	sendToOffscreen.mockImplementation(async ({ type }: { type: string }) => {
		if (type === "CRYPTO_ENCRYPT_OUTER") {
			return { ok: true, data: { iv: "AA==", ciphertext: "AA==" } };
		}
		if (loaded !== "own") return { ok: false, error: "aes decrypt: aead::Error" };
		return { ok: true, data: JSON.stringify({ entries: [], tombstones: [] }) };
	});
});
afterEach(() => vi.useRealTimers());

it("a save waiting behind another writer keeps the worker running until it is written", async () => {
	vi.useFakeTimers();
	let letGo!: () => void;
	const other = withVaultWriteLock(() => new Promise<void>((resolve) => (letGo = resolve)));
	const save = changeVaultEntries("v1", async (entries) => entries);
	await vi.advanceTimersByTimeAsync(100_000);
	expect(getPlatformInfo).toHaveBeenCalledTimes(5);
	expect(written).toEqual([]);

	letGo();
	await Promise.all([other, save]);
	expect(written).toHaveLength(1);
	await vi.advanceTimersByTimeAsync(100_000);
	expect(getPlatformInfo).toHaveBeenCalledTimes(5);
});

it("a save writes nothing when another key is loaded before its entries are sealed", async () => {
	const save = changeVaultEntries("v1", async (entries) => {
		loaded = "another";
		return entries;
	});
	await expect(save).rejects.toThrow(/^Refusing to write/);
	expect(written).toEqual([]);
});
