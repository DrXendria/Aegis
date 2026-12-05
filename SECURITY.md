# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `v0.5.x` (latest) | Yes |
| `v0.4.x` | Security fixes only |
| `< v0.4.0` | No |

## Security Architecture Summary

Aegis Vault is designed as a **100% local, zero-knowledge** desktop password manager:

- **Zero Network Requests:** The desktop application never transmits vault files, credentials, emails, recovery keys, or telemetry to any remote server.
- **Two-Layer Local Isolation:**
  - **Layer 1 (Profile Password):** Verified locally against `accounts.json` using PBKDF2-SHA256 (600,000 iterations, 128-bit random salt, constant-time comparison).
  - **Layer 2 (Vault Password):** Derives a 256-bit AES-GCM key via PBKDF2-SHA256 (600,000 iterations) to encrypt all vault entries, TOTP secrets, payment cards, and notes with a unique 96-bit random IV per record.
- **Offline Recovery Key:** A 120-bit cryptographic key wraps the vault key locally using PBKDF2-SHA256 + AES-256-GCM. The plaintext Recovery Key is never written to disk.
- **Authenticated Local Browser Bridge:** Listens strictly on `127.0.0.1:41937`, requires a 32-character `X-Aegis-Token` (stored with `0600` permissions on Unix), enforces strict `chrome-extension://` and `moz-extension://` CORS origins, and clears unlocked RAM state on lock or exit.
- **Inactivity Auto-Lock & Clipboard Hygiene:** Automatically locks the vault after configurable inactivity and clears copied secrets from the clipboard after 30 seconds.

## Verifying Release Integrity

Every GitHub Release includes a `SHA256SUMS.txt` file containing SHA-256 hashes for all desktop installers (`.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb`, `.rpm`).

```bash
# Linux / macOS
sha256sum -c SHA256SUMS.txt --ignore-missing
```

```powershell
# Windows (PowerShell)
Get-FileHash .\Aegis_0.5.0_x64-setup.exe -Algorithm SHA256
```

## Reporting a Vulnerability

If you discover a security vulnerability in Aegis Vault, the browser extension, or the website:

1. **Please do not open a public GitHub issue** for undisclosed vulnerabilities.
2. Use GitHub's private **Security Advisories** feature on this repository (`Security → Advisories → Report a vulnerability`), or contact the maintainer privately via GitHub (`@DrXendria`).
3. Include steps to reproduce, affected version/platform, and impact assessment.

We aim to acknowledge reports within **48 hours** and release a coordinated fix promptly.
