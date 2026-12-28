package app.bramble.mobile

import org.json.JSONArray
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

// Host-JVM test over the cases every app runs, made by packages/core/src/util/totp.ts.
class TotpTest {
    @Test
    fun matchesTheSharedCases() {
        val vectors = Vectors.load("packages/core/src/util/totp.vectors.json")
        val times = vectors.getJSONArray("times").let { a -> (0 until a.length()).map { a.opt(it) as Long } }
        // Android's `\s` takes a non-breaking space, the JVM's doesn't, so that case can't run here.
        val cases = vectors.getJSONArray("cases").objects().filter { '\u00a0' !in it.getString("key") }
        assertTrue(cases.isNotEmpty())
        val wrong = cases.mapNotNull { case ->
            val want = (Vectors.expected(case, "codes") as JSONArray?)?.strings() ?: times.map { null }
            val got = times.map { Totp.generate(case.getString("key"), it * 1000L) }
            if (got == want) null else "${case.getString("name")}: $got, not $want"
        }
        assertEquals("", wrong.joinToString("\n"))
    }
}
