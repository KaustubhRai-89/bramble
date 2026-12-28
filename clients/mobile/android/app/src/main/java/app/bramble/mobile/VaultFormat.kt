package app.bramble.mobile

import uniffi.vault_crypto.VaultFile
import uniffi.vault_crypto.VaultFilePasswordSlot
import uniffi.vault_crypto.readVaultFile

// The VLT1 v2 container as the autofill provider needs it: the master-password slot (for
// master-password unlock) and the VEK-encrypted entries blob (decrypted after unlock). The Rust
// core reads it (vault_file.rs); all writing stays in vault-format.ts. See docs/vault-format.md.

typealias PasswordSlot = VaultFilePasswordSlot
typealias VaultBlob = VaultFile

/** Magic+version bytes that bind a verifier to this format version (= verifierPrefix()). */
fun verifierPrefix(): ByteArray = "VLT1".toByteArray(Charsets.US_ASCII) + byteArrayOf(0x02)

/** Parse a VLT1 v2 blob. Throws CryptoException on a bad one. */
fun decodeVaultBlob(bytes: ByteArray): VaultBlob = readVaultFile(bytes)
