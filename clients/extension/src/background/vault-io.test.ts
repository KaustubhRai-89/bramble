import { withVaultWriteLock } from "@core/vault/write-lock";
import { afterEach, expect, it, vi } from "vitest";

const { getPlatformInfo, written } = vi.hoisted(() => ({
	getPlatformInfo: vi.fn(async () => ({})),
	written: [] as unknown[],
}));

vi.mock("../platform-api", () => ({ api: { runtime: { getPlatformInfo } } }));
vi.mock("./offscreen-client", () => ({
	sendToOffscreen: async () => ({ ok: true, data: { iv: "AA==", ciphertext: "AA==" } }),
}));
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
		entriesCiphertext: new Uint8Array(),
	}),
	encodeVaultBlob: () => new Uint8Array([9]),
}));

import { changeVaultEntries } from "./vault-io";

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
