// Two-factor vaults, opened by today's code with the real crypto. The files and the slots in them
// were made by a separate implementation (clients/extension/src/fixtures/two-factor/README.md).

import { readdirSync, readFileSync } from "node:fs";
import type { CryptoAdapter } from "@core/adapters/crypto";
import { makeClock } from "@core/sync/device-clock";
import { base64ToBytes, bytesToBase64, bytesToHex, hexToBytes } from "@core/util/bytes";
import { makeReadDecodedBlob, openEntries } from "@core/vault/open-vault";
import { takesLoneKeys } from "@core/vault/slot-policy";
import {
	checkMasterPassword,
	everySlotTakes,
	hasMasterPassword,
	masterPasswordId,
	type SecondFactor,
	SecondFactorError,
	SlotLeftBehindError,
	secondFactorsOf,
	slotsForNewPassword,
	tidySlots,
	withSecondFactor,
} from "@core/vault/two-factor";
import {
	findTwoFactorSlots,
	parseTwoFactorSlot,
	twoFactorPayloads,
} from "@core/vault/two-factor-slot";
import { setWebauthnBackend, setWebauthnRpId } from "@core/vault/webauthn-ceremony";
import {
	decodeVaultBlob,
	encodeVaultBlob,
	findPasswordSlot,
	findWebauthnSlots,
	SLOT_KIND_RECOVERY,
	SLOT_KIND_TWO_FACTOR,
	type VaultBlob,
	verifierPrefix,
} from "@core/vault-format";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "../testing/memory-storage";
import { wasmCrypto } from "../testing/wasm-crypto";

const FIXTURES = `${process.cwd()}/../extension/src/fixtures/two-factor`;
const VECTORS = `${process.cwd()}/../../packages/core-rust/tests/fixtures/two-factor.json`;
const files = readdirSync(FIXTURES).filter((f) => f.endsWith(".bramble"));

interface Vectors {
	salt: string;
	prf: { input: string };
	slots: { name: string; factor: number; params: string; payload: string }[];
	unusable: Record<string, string>;
}
const vectors: Vectors = JSON.parse(readFileSync(VECTORS, "utf8"));
const made: {
	password: string;
	oldPassword: string;
	login: { name: string };
	securityKey: { credentialId: string; secret: string };
	keyFile: string;
} = JSON.parse(readFileSync(`${FIXTURES}/vault.json`, "utf8"));

const NEW_PASSWORD = "a new password 5!Pp";
const KEY_FILE: SecondFactor = { kind: "key-file", text: made.keyFile };
const SECURITY_KEY: SecondFactor = { kind: "security-key", pin: "1234" };

const bytesOf = (name: string) => new Uint8Array(readFileSync(`${FIXTURES}/${name}.bramble`));
const fileOf = (name: string): VaultBlob => decodeVaultBlob(bytesOf(name));

let crypto: CryptoAdapter;
const tap = vi.fn();

beforeAll(async () => {
	crypto = await wasmCrypto();
	setWebauthnRpId("bramble.sh");
	setWebauthnBackend({ create: vi.fn(), get: tap });
});

beforeEach(async () => {
	await crypto.lock();
	tap.mockReset().mockResolvedValue({
		rawId: new TextEncoder().encode(made.securityKey.credentialId),
		prfFirst: hexToBytes(made.securityKey.secret),
		uv: true,
	});
});

/** The vault's key, taken with both halves. */
async function unlock(blob: VaultBlob, password: string, factor: SecondFactor) {
	const got = await withSecondFactor(crypto, blob, factor, async (slot) =>
		(await crypto.unwrapVekTwoFactor({ password, ...slot })) ? true : null,
	);
	return got?.slot ?? null;
}

async function unlockAlone(blob: VaultBlob, password: string) {
	const slot = findPasswordSlot(blob)!;
	return crypto.unwrapVekPassword({
		password,
		saltB64: bytesToBase64(slot.salt),
		slotIdB64: bytesToBase64(slot.slotId),
		verifierB64: bytesToBase64(slot.verifier),
		wrapIvB64: bytesToBase64(slot.wrapIv),
		wrappedVekB64: bytesToBase64(slot.wrappedVek),
		magicVersion: verifierPrefix(),
	});
}

/** The names of the file's entries, under the key held. */
async function names(blob: VaultBlob, saved?: VaultBlob): Promise<string[]> {
	const storage = memoryStorage();
	if (saved) await storage.writeVaultBlob(encodeVaultBlob(saved));
	await storage.writeVaultBlob(encodeVaultBlob(blob));
	const opened = await openEntries(
		{
			crypto,
			storage,
			readDecodedBlob: makeReadDecodedBlob({ storage, slotGuard: { check: async () => {} } }),
			clock: async () => makeClock("test"),
		},
		"default",
		undefined,
		"two-factor",
	);
	return opened!.decrypted.map((e) => e.name);
}

describe("reading a two-factor slot", () => {
	it.each(vectors.slots)("says what it asks for: $name", ({ factor, params, payload }) => {
		const slot = parseTwoFactorSlot(base64ToBytes(Buffer.from(payload, "hex").toString("base64")));
		expect(bytesToHex(slot!.salt)).toBe(vectors.salt);
		if (factor === 2) expect(slot!.factor).toEqual({ kind: "this-device", deviceKeyId: params });
		if (factor === 3) expect(slot!.factor).toEqual({ kind: "key-file", keyId: "K7QM" });
		if (slot!.factor.kind !== "security-key") return;
		const { credentialId, prfSalt, pin, onlyHere, rpId } = slot!.factor;
		expect(bytesToHex(prfSalt)).toBe(vectors.prf.input);
		const flags = Number(pin) + 2 * Number(onlyHere);
		expect(
			Buffer.concat([
				Buffer.from([flags]),
				prfSalt,
				Buffer.from([rpId.length]),
				Buffer.from(rpId, "ascii"),
				credentialId,
			]).toString("hex"),
		).toBe(params);
	});

	it.each(Object.entries(vectors.unusable))("leaves alone what the core refuses: %s", (_, hex) => {
		const payload = hexToBytes(hex);
		expect(parseTwoFactorSlot(payload)).toBeNull();
		const blob: VaultBlob = {
			...fileOf("backup-code-only"),
			slots: [
				...fileOf("backup-code-only").slots,
				{ kind: SLOT_KIND_TWO_FACTOR, payload } as VaultBlob["slots"][number],
			],
		};
		const read = decodeVaultBlob(encodeVaultBlob(blob));
		expect(twoFactorPayloads(read)).toEqual([payload]);
		expect(findTwoFactorSlots(read)).toEqual([]);
		expect(secondFactorsOf(read)).toEqual({ keyFile: false, securityKey: false });
	});

	it.each(files)("%s is written back byte for byte", (name) => {
		const bytes = new Uint8Array(readFileSync(`${FIXTURES}/${name}`));
		expect(encodeVaultBlob(decodeVaultBlob(bytes))).toEqual(bytes);
	});
});

describe("what a vault asks for", () => {
	it.each([
		["on", { keyFile: true, securityKey: true }, true],
		["backup", { keyFile: true, securityKey: true }, true],
		["newer", { keyFile: false, securityKey: false }, false],
		["old-key", { keyFile: true, securityKey: true }, true],
		// The password opens these alone.
		["mixed", null, true],
		["old-password", null, true],
		["backup-code-only", null, false],
	])("%s", (name, asks, password) => {
		expect(secondFactorsOf(fileOf(name))).toEqual(asks);
		expect(hasMasterPassword(fileOf(name))).toBe(password);
		expect(masterPasswordId(fileOf(name)) !== undefined).toBe(password);
	});

	it("doesn't offer a security key this app can't ask for", () => {
		setWebauthnRpId(undefined);
		expect(secondFactorsOf(fileOf("on"))).toEqual({ keyFile: true, securityKey: false });
		setWebauthnRpId("bramble.sh");
	});

	it("takes no key that would open it alone", () => {
		for (const name of ["on", "mixed", "newer"]) expect(takesLoneKeys(fileOf(name))).toBe(false);
	});
});

describe("opening one", () => {
	it.each([
		["its key file", KEY_FILE],
		["its security key", SECURITY_KEY],
	])("takes the password and %s", async (_, factor) => {
		for (const name of ["on", "backup"]) {
			await crypto.lock();
			expect(await unlock(fileOf(name), made.password, factor)).not.toBeNull();
			expect(await names(fileOf(name))).toEqual([made.login.name]);
		}
	});

	it("asks for the key as it was added, once", async () => {
		await unlock(fileOf("on"), made.password, SECURITY_KEY);
		expect(tap).toHaveBeenCalledTimes(1);
		expect(tap).toHaveBeenCalledWith(
			expect.objectContaining({ rpId: "bramble.sh", userVerification: "required", pin: "1234" }),
		);
	});

	it("says no to a wrong password, and holds no key", async () => {
		for (const factor of [KEY_FILE, SECURITY_KEY]) {
			expect(await unlock(fileOf("on"), "not the password", factor)).toBeNull();
		}
		await expect(names(fileOf("on"))).rejects.toThrow();
	});

	it("says no to another secret from the security key", async () => {
		tap.mockResolvedValue({ ...(await tap()), prfFirst: new Uint8Array(32) });
		expect(await unlock(fileOf("on"), made.password, SECURITY_KEY)).toBeNull();
	});

	it("tells a wrong key file from a wrong password", async () => {
		const reason = (text: string) =>
			unlock(fileOf("on"), made.password, { kind: "key-file", text }).then(
				() => "opened",
				(e) => (e instanceof SecondFactorError ? e.reason : e),
			);
		expect(await reason("my shopping list")).toBe("not-a-key-file");
		expect(await reason(made.keyFile.replace("K7QM-0123", "K7QM-0124"))).toBe("not-a-key-file");
		expect(await reason("bramble-key-2 something else")).toBe("newer-key-file");
		const only = { ...fileOf("on"), slots: fileOf("on").slots.slice(0, 2) };
		await expect(unlock(only, made.password, KEY_FILE)).rejects.toMatchObject({
			reason: "other-key-file",
		});
	});

	it("says a slot is damaged when both halves were right", async () => {
		const blob = fileOf("on");
		const slot = findTwoFactorSlots(blob).find((s) => s.factor.kind === "key-file")!;
		// Inside the wrapped vault key, past the verifier and its IV.
		slot.payload[slot.payload.length - 70]! ^= 1;
		blob.slots = [blob.slots[0]!, { kind: SLOT_KIND_TWO_FACTOR, payload: slot.payload }] as never;
		await expect(unlock(blob, made.password, KEY_FILE)).rejects.toMatchObject({
			reason: "damaged-slot",
		});
	});
});

describe("a slot that kept the vault's old key", () => {
	it("opens nothing, not even a copy from before the key change", async () => {
		const blob = fileOf("old-key");
		expect(await unlock(blob, made.password, KEY_FILE)).not.toBeNull();
		await expect(names(blob)).rejects.toThrow(/aead/);
		// The copy opens under the key held; its slots are not the file's.
		await unlock(fileOf("on"), made.password, KEY_FILE);
		const live = { ...blob, entriesCiphertext: new Uint8Array(64) };
		await expect(names(live, fileOf("on"))).rejects.toThrow(/aead/);
	});

	it("goes once the vault is open another way", async () => {
		const blob = fileOf("old-key");
		const stale = await unlock(blob, made.password, KEY_FILE);
		const slot = await unlock(blob, made.password, SECURITY_KEY);
		const tidy = await tidySlots(crypto, blob, {
			password: made.password,
			slot: slot!,
			outOfDate: new Set([bytesToBase64(stale!.payload)]),
		});
		expect(tidy!.changes).toEqual(["out-of-date-removed"]);
		const after = tidy!.apply(blob);
		expect(twoFactorPayloads(after)).toEqual([slot!.payload]);
		expect(secondFactorsOf(after)).toEqual({ keyFile: false, securityKey: true });
	});
});

describe("tidying after an unlock", () => {
	const nothing = new Set<string>();

	it("does nothing to a vault that is as it should be", async () => {
		const slot = await unlock(fileOf("on"), made.password, KEY_FILE);
		const used = { password: made.password, slot: slot!, outOfDate: nothing };
		expect(await tidySlots(crypto, fileOf("on"), used)).toBeNull();
	});

	it("moves slots left on the old password to the one just typed", async () => {
		const blob = fileOf("old-password");
		expect(await unlockAlone(blob, made.password)).toBe(true);
		const tidy = await tidySlots(crypto, blob, { password: made.password, outOfDate: nothing });
		expect(tidy!.changes).toEqual(["moved-to-password"]);
		const after = tidy!.apply(blob);
		expect(await everySlotTakes(crypto, after, made.password)).toBe(true);
		await crypto.lock();
		expect(await unlock(after, made.oldPassword, KEY_FILE)).toBeNull();
		expect(await unlock(after, made.password, KEY_FILE)).not.toBeNull();
		expect(await names(after)).toEqual([made.login.name]);
	});

	it("takes out what opens the vault alone, after both halves have", async () => {
		const blob = fileOf("mixed");
		const slot = await unlock(blob, made.password, KEY_FILE);
		const used = { password: made.password, slot: slot!, outOfDate: nothing };
		const tidy = await tidySlots(crypto, blob, used);
		expect(tidy!.changes).toEqual(["lone-removed"]);
		expect(tidy!.apply(blob).slots.map((s) => s.kind)).toEqual([
			SLOT_KIND_RECOVERY,
			SLOT_KIND_TWO_FACTOR,
		]);
		// Not from a file that no longer has the slot that proved it.
		const gone = { ...blob, slots: blob.slots.slice(0, 3) };
		expect(tidy!.apply(gone).slots).toEqual(gone.slots);
	});

	it("leaves a mixed vault alone when the password opened it", async () => {
		const blob = fileOf("mixed");
		await unlockAlone(blob, made.password);
		const used = { password: made.password, outOfDate: nothing };
		expect(await tidySlots(crypto, blob, used)).toBeNull();
		expect(findWebauthnSlots(blob)).toHaveLength(1);
	});
});

describe("the master password", () => {
	it("is checked with the vault open", async () => {
		await expect(checkMasterPassword(crypto, fileOf("on"), made.password)).rejects.toThrow(
			/locked/,
		);
		await unlock(fileOf("on"), made.password, KEY_FILE);
		expect(await checkMasterPassword(crypto, fileOf("on"), made.password)).toBe(true);
		expect(await checkMasterPassword(crypto, fileOf("on"), "not the password")).toBe(false);
		expect(await checkMasterPassword(crypto, fileOf("newer"), made.password)).toBeNull();
	});

	it.each(["on", "mixed"])("changes in every slot at once: %s", async (name) => {
		const blob = fileOf(name);
		await unlock(blob, made.password, KEY_FILE);
		const next = await slotsForNewPassword(crypto, blob, NEW_PASSWORD);
		const after = next.apply(blob);
		expect(after.slots).toHaveLength(blob.slots.length);
		expect(masterPasswordId(after)).toBe(next.id);
		expect(next.id).not.toBe(masterPasswordId(blob));
		expect(await everySlotTakes(crypto, after, NEW_PASSWORD)).toBe(true);
		expect(await everySlotTakes(crypto, after, made.password)).toBe(false);
		await crypto.lock();
		expect(await unlock(after, made.password, KEY_FILE)).toBeNull();
		expect(await unlock(after, NEW_PASSWORD, KEY_FILE)).not.toBeNull();
		expect(await names(after)).toEqual([made.login.name]);
		// Only over the slots it was made from.
		expect(() => next.apply(fileOf("old-password"))).toThrow(/changed meanwhile/);
	});

	it("doesn't change while a slot can't come along", async () => {
		await unlock(fileOf("on"), made.password, KEY_FILE);
		const [, , , device] = fileOf("on").slots;
		const newer = twoFactorPayloads(fileOf("newer"))[0]!;
		const blob = {
			...fileOf("on"),
			slots: [...fileOf("on").slots.filter((s) => s !== device)],
		};
		blob.slots.push({ kind: SLOT_KIND_TWO_FACTOR, payload: newer } as VaultBlob["slots"][number]);
		await expect(slotsForNewPassword(crypto, blob, NEW_PASSWORD)).rejects.toThrow(
			SlotLeftBehindError,
		);
	});
});
