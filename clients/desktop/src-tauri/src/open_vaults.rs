//! The vaults open in this process, and everything it holds for one: its key, its autofill index,
//! its SSH keys and the clock its auto-lock runs on. A vault closes here, so all of it goes at once.
//! See docs/multiple-vaults.md, "Keeping several vaults open".

use crate::{autolock, biometric, held_key, index_store, socket, ssh_agent};

/// No vault is open. The key a joining device was sent opens none: it has no vault yet.
pub fn none() -> bool {
    vault_crypto::open_vaults().is_empty()
}

pub fn is_open(vault: &str) -> bool {
    !vault_crypto::is_locked(Some(vault.to_owned()))
}

/// Close one vault, or with no name the key a joining device was sent. `idle` is the auto-lock's,
/// the only one that keeps a key for the fingerprint (Linux).
pub fn close(vault: Option<&str>, idle: bool) {
    if let Some(vault) = vault {
        biometric::before_lock(vault, idle);
    }
    vault_crypto::close_vault(vault.map(str::to_owned));
    if let Some(vault) = vault {
        index_store::clear(vault);
        ssh_agent::forget_keys_of(vault);
        held_key::vault_closed(Some(vault));
    }
    autolock::closed(vault);
    socket::recheck_browsers();
}

pub fn close_all() {
    biometric::forget_all();
    vault_crypto::lock();
    index_store::clear_all();
    ssh_agent::forget_keys();
    held_key::vault_closed(None);
    autolock::closed_all();
    socket::recheck_browsers();
}

#[cfg(test)]
pub mod testing {
    /// Open `vault` with a key of its own.
    pub fn open(vault: &str) {
        vault_crypto::generate_vek(Some(vault.to_owned())).unwrap();
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::index_store::IndexEntry;

    fn holds(vault: &str) -> bool {
        is_open(vault)
            && index_store::secret_for(vault, "a").is_some()
            && autolock::last_used(vault).is_some()
    }

    fn open(vault: &str) {
        testing::open(vault);
        index_store::set(
            vault,
            vec![IndexEntry {
                id: "a".into(),
                ..Default::default()
            }],
        );
        autolock::opened(Some(vault));
    }

    #[test]
    fn closing_a_vault_drops_what_is_held_for_it_and_nothing_of_another() {
        let _g = crate::pairing::test_lock();
        close_all();
        open("personal");
        open("family");
        close(Some("personal"), false);
        assert!(!is_open("personal"));
        assert!(index_store::secret_for("personal", "a").is_none());
        assert!(autolock::last_used("personal").is_none());
        assert!(holds("family"));
        assert!(!none());
        close_all();
        assert!(none() && !holds("family"));
    }

    #[test]
    fn a_joining_devices_key_opens_no_vault_and_goes_by_itself() {
        let _g = crate::pairing::test_lock();
        close_all();
        vault_crypto::generate_vek(None).unwrap();
        assert!(none());
        open("personal");
        close(None, false);
        assert!(vault_crypto::is_locked(None));
        assert!(holds("personal"));
        close_all();
    }
}
