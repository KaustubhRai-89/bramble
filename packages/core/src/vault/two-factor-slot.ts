// What a two-factor slot (kind 0x04) asks for. The Rust core is given the whole payload and is what
// opens it (core-rust/src/two_factor.rs); this only says which second factor to prompt for, and
// refuses exactly the payloads the core does.
//
//   layout(1) kdf(1) factor(1) slotId(16) salt(16) n(2, BE) params(n) then 152 sealed bytes

import { base64ToBytes, bytesToBase64, bytesToHex } from "../util/bytes";
import { type OpaqueSlot, SLOT_KIND_TWO_FACTOR, type Slot, type VaultBlob } from "../vault-format";

const LAYOUT = 1;
const KDF_ARGON2ID = 1;
export const FACTOR_SECURITY_KEY = 1;
const FACTOR_DEVICE = 2;
export const FACTOR_KEY_FILE = 3;

const SALT_AT = 19;
const PARAMS_LEN_AT = 35;
const PARAMS_AT = 37;
/** verifier(32) wrapIv(12) wrappedVek(48) sealedIv(12) sealed(48) */
const TAIL_LEN = 152;

const PRF_SALT_LEN = 32;
const MAX_CREDENTIAL_ID = 1023;
const FLAG_PIN = 1;
const FLAG_ONLY_HERE = 2;
const KEY_ID = /^[0-9A-HJKMNP-TV-Z]{4}$/;

export type Factor =
	| {
			kind: "security-key";
			credentialId: Uint8Array;
			prfSalt: Uint8Array;
			/** The key's PIN or a fingerprint was given when it was added. It answers with another secret
			 * without one, so an unlock asks the same way. */
			pin: boolean;
			/** It answers only on the device or account that made it (Touch ID, Windows Hello). */
			onlyHere: boolean;
			/** The rpID it was added under; "" for the browser's own. */
			rpId: string;
	  }
	| { kind: "this-device"; deviceKeyId: string }
	| { kind: "key-file"; keyId: string };

export interface TwoFactorSlot {
	/** The slot as the file holds it. */
	payload: Uint8Array;
	/** For the password: every slot of one password shares it. */
	salt: Uint8Array;
	factor: Factor;
}

function parseFactor(factor: number, params: Uint8Array): Factor | null {
	switch (factor) {
		case FACTOR_DEVICE:
			return params.length === 16 ? { kind: "this-device", deviceKeyId: bytesToHex(params) } : null;
		case FACTOR_KEY_FILE: {
			const keyId = String.fromCharCode(...params);
			return KEY_ID.test(keyId) ? { kind: "key-file", keyId } : null;
		}
		case FACTOR_SECURITY_KEY: {
			// flags(1) prfSalt(32) rpIdLen(1) rpId credentialId(1 to 1023)
			const flags = params[0] ?? 0;
			const rpIdAt = 1 + PRF_SALT_LEN + 1;
			const credentialAt = rpIdAt + (params[rpIdAt - 1] ?? 0);
			const credentialLen = params.length - credentialAt;
			if (credentialLen < 1 || credentialLen > MAX_CREDENTIAL_ID) return null;
			if ((flags & ~(FLAG_PIN | FLAG_ONLY_HERE)) !== 0) return null;
			const rpId = params.slice(rpIdAt, credentialAt);
			if (rpId.some((c) => c < 0x21 || c > 0x7e)) return null;
			return {
				kind: "security-key",
				credentialId: params.slice(credentialAt),
				prfSalt: params.slice(1, 1 + PRF_SALT_LEN),
				pin: (flags & FLAG_PIN) !== 0,
				onlyHere: (flags & FLAG_ONLY_HERE) !== 0,
				rpId: String.fromCharCode(...rpId),
			};
		}
		default:
			return null;
	}
}

/** The params of a security key's slot, as `parseFactor` reads them back. */
export function securityKeyParams(
	key: Omit<Extract<Factor, { kind: "security-key" }>, "kind">,
): Uint8Array {
	const rpId = new TextEncoder().encode(key.rpId);
	return Uint8Array.from([
		(key.pin ? FLAG_PIN : 0) | (key.onlyHere ? FLAG_ONLY_HERE : 0),
		...key.prfSalt,
		rpId.length,
		...rpId,
		...key.credentialId,
	]);
}

/** What a factor to make a slot with is. Null where no slot could be used. */
export function factorOf(factor: number, paramsB64: string): Factor | null {
	return parseFactor(factor, base64ToBytes(paramsB64));
}

/** Names a slot's factor: two slots with the same one ask for the same key or file. */
export function factorIdOf(payload: Uint8Array): string {
	const n = (payload[PARAMS_LEN_AT]! << 8) | payload[PARAMS_LEN_AT + 1]!;
	return factorId(payload[2]!, bytesToBase64(payload.slice(PARAMS_AT, PARAMS_AT + n)));
}

export const factorId = (factor: number, paramsB64: string): string => `${factor}:${paramsB64}`;

/** Null for a slot this build can't use, which stays in the file as it is. */
export function parseTwoFactorSlot(payload: Uint8Array): TwoFactorSlot | null {
	if (payload.length < PARAMS_AT + TAIL_LEN) return null;
	if (payload[0] !== LAYOUT || payload[1] !== KDF_ARGON2ID) return null;
	const n = (payload[PARAMS_LEN_AT]! << 8) | payload[PARAMS_LEN_AT + 1]!;
	if (payload.length !== PARAMS_AT + n + TAIL_LEN) return null;
	const factor = parseFactor(payload[2]!, payload.slice(PARAMS_AT, PARAMS_AT + n));
	return factor && { payload, salt: payload.slice(SALT_AT, PARAMS_LEN_AT), factor };
}

export const isTwoFactor = (slot: Slot): slot is OpaqueSlot => slot.kind === SLOT_KIND_TWO_FACTOR;

export const isUsableTwoFactor = (slot: Slot): boolean =>
	isTwoFactor(slot) && parseTwoFactorSlot(slot.payload) !== null;

/** Every two-factor slot's payload, whether or not this build can use it. */
export function twoFactorPayloads(blob: VaultBlob): Uint8Array[] {
	return blob.slots.filter(isTwoFactor).map((slot) => slot.payload);
}

/** The two-factor slots this build can use. */
export function findTwoFactorSlots(blob: VaultBlob): TwoFactorSlot[] {
	return twoFactorPayloads(blob).flatMap((payload) => parseTwoFactorSlot(payload) ?? []);
}
