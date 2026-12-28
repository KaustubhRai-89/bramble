package app.bramble.mobile

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class KeepUnlockedStoreTest {
    @Test
    fun aVaultGoesByItsOwnTimeoutThenTheDevicesThenFifteenMinutes() {
        assertEquals(5, KeepUnlockedStore.autoLockMinutes("5", "60"))
        // "Never" and "Immediately" are answers, not absences.
        assertEquals(0, KeepUnlockedStore.autoLockMinutes("0", "60"))
        assertEquals(-1, KeepUnlockedStore.autoLockMinutes("-1", "60"))
        assertEquals(60, KeepUnlockedStore.autoLockMinutes(null, "60"))
        assertEquals(15, KeepUnlockedStore.autoLockMinutes(null, null))
        assertEquals(60, KeepUnlockedStore.autoLockMinutes("null", "60"))
    }

    @Test
    fun aUseMovesTheTimeOfALiveSessionAndNothingElse() {
        assertEquals("5000|iv|ct", KeepUnlockedStore.slid("1000|iv|ct", 5000, 4000))
        assertEquals("5000|iv|ct", KeepUnlockedStore.slid("1000|iv|ct", 5000, null))
        assertNull(KeepUnlockedStore.slid("1000|iv|ct", 5001, 4000))
        assertNull(KeepUnlockedStore.slid("", 5000, null))
        assertNull(KeepUnlockedStore.slid("x|iv|ct", 5000, null))
    }
}
