---
version: 1.53.0
---

Moving entries between vaults is more reliable.

- Moving or copying entries to another vault now runs in its own window, so it isn't lost when the popup closes.
- The last sync time now counts the mailbox, not only direct syncs between devices.
- Turning the mailbox off and back on no longer misses changes made in between.
- Pressing Ctrl+Shift+L (Cmd+Shift+L on a Mac) again fills the next login saved for the site.
- Drag a login's websites into the order you want.
- Choose where Bramble offers a login, for each of its websites: anywhere on the site, on one host only, on one exact address, or never. Click the gear next to the website.
- A new item now opens after you save it, so you can copy from it right away.
- The login list, the icon in fields and the save card now show on top of pop-up sign-in boxes that used to hide them, as on amctheatres.com.
- Save a login's website without typing https://.
- Bramble now clears a copied password or emergency code from the clipboard after the time set in Settings.
- If one backup server doesn't answer, later backups still run.
- When you open a website from Bramble, your login is now filled in only on that site, not on its other subdomains.
- A long website address in a login now always shows the whole site name.
- To turn off your master password, you now have to enter it first.
- Nothing on a page can cover the login list any more, and Bramble fills in a login only when the list is visible.
- Bramble no longer fills identities and custom fields into boxes that are hidden or off the page.
- On a 2FA code box, the list now shows every login for the site and says which ones have no 2FA code.
- Linking the desktop app no longer replaces a browser vault that has cloud backups or a mailbox set up.
- With auto-lock set to Immediate, Bramble now always locks when you close it.
- A passkey prompt left open for a while no longer fails.
- Breach checks and Confirm passkeys once per unlock are now set for each vault.
- Weekly breach checks are now spread out over time.
- Stopping sync on a device now asks for your master password.
- Bramble now warns you before it saves a password for a backup server at an http:// address, which isn't encrypted.
- When you unlock Bramble, it now shows the list of your items, not the last screen or search from before it locked.
- If another Bramble window is still saving, a save now says so and keeps what you typed.
- A security key you add on one device now unlocks your vault on all your synced devices. For keys you added before, choose Add again in Settings → Security.
- Keys that unlock Bramble (Touch ID, Windows Hello or a security key) are better protected. Older ones still work. To replace one, choose Add again in Settings → Security.
- The Bramble icon in a field now opens the login list in pop-up sign-in boxes that used to block the click.
- Adding a device is simpler: choose Phone or Computer, then follow three steps.
- Add a vault now asks first whether to create a vault, join a device, or restore or import.
- Changing a vault's key with Rotate secret or Pair again while Bramble is saving or syncing no longer hides items or breaks attachments.
- A damaged PDF you attach is now kept as it is. Before, scrubbing its metadata could leave a page or picture blank.
- Various fixes and UI improvements.
