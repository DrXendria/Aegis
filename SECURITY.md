# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `v0.6.x` (latest) | Yes |
| `v0.5.x` | Yes |
| `v0.4.x` | Security fixes only |
| `< v0.4.0` | No |

## Security Architecture Summary

Aegis Vault is designed as a **100% local, zero-knowledge** desktop password manager:

- **Zero Network Requests:** The desktop application never transmits vault files, credentials, emails, recovery keys, or telemetry to any remote server.
- **Two-Layer Local Isolation:**
  - **Layer 1 (Profile Password):** Verified locally against `accounts.json` using PBKDF2-SHA256 (600,000 iterations, 128-bit random salt, constant-time comparison).
  - **Layer 2 (Vault Password):** Derives a 256-bit AES-GCM key via PBKDF2-SHA256 (600,000 iterations) to encrypt all vault entries, TOTP secrets, payment cards, and notes with a unique 96-bit random IV per record.
- **Offline Recovery Key:** A 120-bit cryptographic key wraps the vault key locally using PBKDF2-SHA256 + AES-256-GCM. Downloading the optional emergency kit writes the recovery key in plain text. Keep the file offline and private.
## Local backend in v0.6.0

The desktop bridge listens on loopback at `127.0.0.1:41937`. The optional native host forwards requests to this same endpoint. The app stores the pairing token in the OS credential store when available. If unavailable, the app reuses an existing legacy token or creates a session-only token. Re-pairing may be required after a restart.

The extension stores its pairing token locally in the browser profile. It keeps encrypted pending writes between sessions. The token also protects the queue, so access to the whole profile can expose both. A lock response invalidates the session snapshot. If the app disappears without a response, offline access can continue for up to 15 minutes after the last authorized snapshot. Protect the browser profile and the OS session.

Desktop vault encryption, password verification, key derivation, recovery wrapping and TOTP run in Rust. The webview receives opaque key handles. Locking clears the Rust key table. Password input and decrypted data still pass through the webview. Mobile, browser preview, the extension queue and offline transfer tools use WebCrypto. Decrypted records can exist in app and bridge memory while unlocked. Account metadata, filenames and local vault categories can be visible on disk. Snapshots, rollback files and old backups may retain previous data after edits or password changes. The app attempts to clear an unchanged clipboard copy after 30 seconds when read access is available. Clipboard history and external clipboard managers are outside its control.

The old localStorage master password is removed at startup. Mobile users must unlock with their master password to enroll a device key again. The iOS integration uses a prerelease [keystore plugin](https://github.com/impierce/tauri-plugin-keystore) and needs physical device validation before release.

## Verifying Release Integrity

A completed desktop release includes a `SHA256SUMS.txt` file containing SHA-256 hashes for all desktop installers (`.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb`, `.rpm`).

```bash
# Linux / macOS
sha256sum -c SHA256SUMS.txt --ignore-missing
```

```powershell
# Windows (PowerShell)
Get-FileHash .\Aegis_0.6.0_x64-setup.exe -Algorithm SHA256
```

## Reporting a Vulnerability

If you discover a security vulnerability in Aegis Vault, the browser extension, or the website:

1. **Please do not open a public GitHub issue** for undisclosed vulnerabilities.
2. Use GitHub's private **Security Advisories** feature on this repository (`Security → Advisories → Report a vulnerability`), or contact the maintainer privately via GitHub (`@DrXendria`).
3. Include steps to reproduce, affected version/platform, and impact assessment.

We aim to acknowledge reports within **48 hours** and release a coordinated fix promptly.
