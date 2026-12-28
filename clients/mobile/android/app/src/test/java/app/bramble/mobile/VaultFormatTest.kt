package app.bramble.mobile

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.Base64

// Host-JVM test over the vault files packages/core/src/vault-format.ts reads in its own tests.
class VaultFormatTest {
    private fun b64(bytes: ByteArray) = Base64.getEncoder().encodeToString(bytes)

    private fun read(file: String): Map<String, String?>? {
        val blob = try {
            decodeVaultBlob(Base64.getDecoder().decode(file))
        } catch (e: IllegalArgumentException) {
            return null
        }
        return mapOf(
            "slotId" to blob.passwordSlot?.let { b64(it.slotId) },
            "salt" to blob.passwordSlot?.let { b64(it.salt) },
            "verifier" to blob.passwordSlot?.let { b64(it.verifier) },
            "wrapIv" to blob.passwordSlot?.let { b64(it.wrapIv) },
            "wrappedVek" to blob.passwordSlot?.let { b64(it.wrappedVek) },
            "entriesIv" to b64(blob.entriesIv),
            "entriesCiphertext" to b64(blob.entriesCiphertext),
        )
    }

    // This reader keeps only the first password slot of the ones a case lists.
    private fun expected(reads: JSONObject): Map<String, String?> {
        val slot = reads.getJSONArray("slots").objects().firstOrNull { it.getLong("kind") == 1L }
        return listOf("slotId", "salt", "verifier", "wrapIv", "wrappedVek").associateWith { slot?.getString(it) } +
            listOf("entriesIv", "entriesCiphertext").associateWith { reads.getString(it) }
    }

    @Test
    fun matchesTheSharedCases() {
        val cases = Vectors.load("packages/core/src/vault-format.vectors.json").getJSONArray("cases").objects()
        assertTrue(cases.isNotEmpty())
        for (case in cases) {
            val want = (Vectors.expected(case, "reads") as JSONObject?)?.let { expected(it) }
            assertEquals(case.getString("name"), want, read(case.getString("file")))
        }
    }
}
