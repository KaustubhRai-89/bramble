---
version: 1.39.0
---

The last sync time is right when you use the mailbox.

- The last sync time now counts the mailbox, not only direct syncs between devices.
- Turning the mailbox off and back on no longer misses changes made in between.
- Drag a login's websites into the order you want.
- Choose where Bramble offers a login, for each of its websites: anywhere on the site, on one host only, or never. Tap the gear next to the website.
- A login saved for accounts.example.com now also shows on shop.example.com and the rest of example.com.
- A new item now opens after you save it, so you can copy from it right away.
- After you lock Bramble, autofill always asks you to unlock again.
- Save a login's website without typing https://.
- Bramble now clears a copied emergency code from the clipboard after the time set in Settings.
- A long website address in a login now always shows the whole site name.
- Importing from another app while Import is open now asks which vault to use.
- Keyboard suggestions and breach checks are now set for each vault.
- Weekly breach checks are now spread out over time.
- Stopping sync on a device now asks for your master password.
- Bramble now warns you before it saves a password for a backup server at an http:// address, which isn't encrypted.
- If saving a new passkey to your vault fails, Bramble now tries again later instead of losing it.
- A security key you add on one device now unlocks your vault on all your synced devices.
- Security keys that unlock Bramble are better protected. Older ones still work. To replace one, choose Add again in Settings → Security.
- Adding a device is simpler: choose Phone or Computer, then follow three steps.
- Add a vault now asks first whether to create a vault, join a device, or restore or import.
- Changing a vault's key with Rotate secret or Pair again while Bramble is saving or syncing no longer hides items or breaks attachments.
- A damaged PDF you attach is now kept as it is. Before, scrubbing its metadata could leave a page or picture blank.
- Fixed a case where removing a device didn't reach your other devices.
- Moving your mailbox from your own server to Bramble's no longer gets stuck.
- When you attach a PDF made with LaTeX, Bramble now also removes its figures' file names, authors and dates.
- Fixed a case where a device waited up to an hour for changes after you moved your mailbox to another server.
- With Until app closes, autofill now locks with the app. Restarting your phone locks it too, whatever the timeout.
- When you remove a device, you can also stop using a mailbox or email alias server its owner runs.
- When you remove a device someone else used, Bramble now helps you change the vault's key and master password.
- Backups no longer stop after you change a vault's key with Rotate secret or Pair again. If yours did, Settings → Backups now asks for the backup's credentials again.
- Give an item an icon that another item in your vault already has.
- New Fastmail backups no longer fail with a 409 error. If yours does, change its Server URL to https://myfiles.fastmail.com.
- Various fixes and UI improvements.
