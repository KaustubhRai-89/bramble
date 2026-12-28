package app.bramble.mobile

import org.junit.Assert.assertEquals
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
}
