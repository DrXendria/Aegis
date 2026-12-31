# Aegis Vault product privacy policy

Effective 31 December 2026 · Publisher: [DrXendria](https://github.com/DrXendria)

This policy covers the Aegis Vault desktop password manager, including Windows version 0.2.0, and its optional browser extension. Features vary by version. Recovery keys, account deletion controls and the browser bridge described below apply to versions that include them. The [website](https://aegis-vault-web.onrender.com/privacy) has separate cookie and analytics controls.

## What stays on your device and why

Aegis stores the information you enter or import so you can unlock, organize, retrieve and restore your vault across sessions. The desktop app does not require a hosted account. It does not send your vault to the publisher, operate a cloud sync service, sell your data or send usage analytics.

- **Local account.** Aegis uses an email address as a local identifier. It keeps a profile ID, name, profile password verifier and salt, preferences and timestamps. Aegis uses these to identify and authenticate the local user. It can remember the selected account, language and appearance in application storage.
- **Vault.** Saved sites, usernames, passwords, payment card details, subscriptions, secure notes, one-time code secrets and other entry fields are stored as encrypted records. Aegis uses them for retrieval, local search, autofill, code generation, subscription totals and local password checks as available.
- **Files and metadata.** The operating system's application data directory contains files such as `accounts.json` and `vault_<id>.aegis`. On Windows the usual location is `%APPDATA%\com.drxendria.aegis`. Account information, file names, custom categories, timestamps and settings can be readable outside encrypted records. Aegis also uses local webview storage for preferences, backup state and, in some versions, encrypted snapshots.
- **Recovery.** Where supported, Aegis keeps a local recovery verifier and encrypted key material so you can regain access. An emergency kit you choose to download contains the readable recovery key. Keep it private and separate from your vault. The publisher cannot recover a lost key for you.

## Backups, exports and sharing

Aegis may create temporary files, rollback copies such as `.bak`, and encrypted backup snapshots for recovery. Automatic disk backups are normally scheduled every 14 days when the app runs. This interval is not a deletion deadline. Disk backups normally go to `Documents/Aegis-Backups`, or the app data directory if Documents is unavailable. Manual backups and exports can be saved elsewhere.

Plaintext exports, copied values and recovery kits can expose secrets. Aegis cannot remove copies made by clipboard history, other apps, backup software or a sync service you use. If you put files in a synced folder, your provider may transfer them off the device. The destination you choose controls any data you share.

## Optional browser integration

The desktop app can be used without the extension. On supported versions you can pair it using a local token. The extension uses site addresses and form fields to match accounts, fill credentials or cards and offer to save new or changed records. It communicates with Aegis on the same computer through a loopback bridge at `127.0.0.1:41937`, directly or through an optional native helper. Filled values become accessible to the destination page and may be sent to the site when you use its forms.

The desktop app uses the OS credential store when available. Some installations use a legacy token file or a session-only token. The browser profile holds the pairing token, preferences, sites where prompts are muted and encrypted pending saves. In extension 0.4.0 an encrypted session snapshot can support offline access for up to 15 minutes from the last authorized snapshot. A lock response invalidates it. Pending saves can survive browser restarts until synchronized or cleared. The token protects cached data, so someone with access to the entire browser profile may obtain both.

You can decline save prompts, mute them for a site, restrict site access in your browser, or disable the extension. To remove its local data, clear the extension's storage or remove the extension and check each browser profile. Unsynchronized saves may be lost. Disabling the extension alone does not erase stored data.

## Retention, controls and deletion

Local records persist between sessions until you delete them or remove the stored files. You can review, change, export or delete entries in the app. Locking or signing out ends access to the open vault and leaves saved files in place.

Where available, use **Security** to delete the local account and vault with your profile password. For older versions without this control, including 0.2.0, close Aegis and use your operating system to remove the app's data if you intend to erase all local profiles. Removing the entire app data directory affects every Aegis account in that OS profile. First preserve any data you need.

Uninstalling or deleting an entry does not guarantee removal of every copy. Review backup folders, rollback files, exports, recovery kits, webview storage, browser profiles, OS credential stores, clipboard history, synced copies and the recycle bin separately. Old backups may contain deleted records or still open with a previous password. Aegis does not remotely delete files or guarantee secure erasure from storage media.

## Security and contact

Aegis uses PBKDF2-SHA256 for password-based key derivation and AES-256-GCM for vault records. Passwords and decrypted values can be present in memory while in use. In older builds, including the 0.2.0 code path on devices reporting biometric support, quick unlock could store the master password in local webview storage in readable form. Desktop 0.6.0 removes that legacy value at startup. Use a current release, a strong unique master password, device encryption and an OS account you control. Lock the vault before leaving your device.

For general privacy questions use the [project issue tracker](https://github.com/DrXendria/Aegis/issues). Issues are public. Do not post credentials, tokens, vault files, recovery keys or personal data. For security issues follow the [security reporting instructions](SECURITY.md). Policy updates will be published at this same address with a revised effective date.
