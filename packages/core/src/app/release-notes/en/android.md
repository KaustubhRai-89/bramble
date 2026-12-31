---
version: 0.44.0
---

Open an app straight from its login.

- Linked apps have their own section in a login, with each app's icon and name. Tap one to open it.
- Logins and passkeys now work in Firefox Nightly, Titanium and many other browsers.
- Give an item an icon that another item in your vault already has.
- A new login saved from an app now also works on the app's website and in its other versions, if the website lists them.
- New Fastmail backups no longer fail with a 409 error. If yours does, change its Server URL to https://myfiles.fastmail.com.
- At larger text sizes, the status bar no longer covers an open menu.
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
- Other autofill apps no longer offer to fill or save inside Bramble.
- Fill and save now links a login to the app's developer, not only its name.
- Keyboard suggestions, copying 2FA codes and breach checks are now set for each vault.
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
- Various fixes and UI improvements.
