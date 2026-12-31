---
version: 0.31.0
---

The last sync time is right when you use the mailbox.

- The last sync time now counts the mailbox, not only direct syncs between devices.
- Turning the mailbox off and back on no longer misses changes made in between.
- Drag a login's websites into the order you want.
- Choose where Bramble offers a login, for each of its websites: anywhere on the site, on one host only, or never. Click the gear next to the website.
- On Mac and Windows, allow screenshots for 10 minutes from Bramble's icon in the menu bar or tray, for when screen sharing hides the window.
- A login saved for accounts.example.com now also shows on shop.example.com and the rest of example.com.
- A new item now opens after you save it, so you can copy from it right away.
- Save a login's website without typing https://.
- Bramble now clears a copied emergency code from the clipboard after the time set in Settings.
- A long website address in a login now always shows the whole site name.
- The temporary copy of an attachment you opened is now deleted when its vault locks, even with Bramble's window closed.
- Closing the Connect window now cancels a browser link still in progress.
- On Linux, after you switch to another vault, the fingerprint reader now unlocks that vault, not the one before it.
- On Windows, Bramble's own forms no longer suggest what you typed in them before, and those old suggestions are now deleted.
- Breach checks, and AutoFill suggestions on a Mac, are now set for each vault.
- Weekly breach checks are now spread out over time.
- Stopping sync on a device now asks for your master password.
- Bramble now warns you before it saves a password for a backup server at an http:// address, which isn't encrypted.
- If saving a new passkey to your vault fails, Bramble now tries again later instead of losing it.
- A security key you add on one device now unlocks your vault on all your synced devices.
- Security keys that unlock Bramble are better protected. Older ones still work. To replace one, choose Add again in Settings → Security.
- Adding a device is simpler: choose Phone or Computer, then follow three steps.
- Add a vault now asks first whether to create a vault, join a device, or restore or import.
- A scheduled backup that couldn't be sent no longer shows as made. Bramble now says why and tries again.
- Changing a vault's key with Rotate secret or Pair again while Bramble is saving or syncing no longer hides items or breaks attachments.
- A damaged PDF you attach is now kept as it is. Before, scrubbing its metadata could leave a page or picture blank.
- Fixed a case where removing a device didn't reach your other devices.
- After you unlock, Bramble now asks before a server you reached with ssh -A uses your SSH keys, unless the unlock screen already showed its name.
- Moving your mailbox from your own server to Bramble's no longer gets stuck.
- With Ask before each use on, unlocking Bramble now allows only the SSH request on the screen.
- If a change to your emergency code, Touch ID, Windows Hello or Start Bramble at login fails, Bramble now says why.
- When you attach a PDF made with LaTeX, Bramble now also removes its figures' file names, authors and dates.
- Fixed a case where a device waited up to an hour for changes after you moved your mailbox to another server.
- Various fixes and UI improvements.
