# Aegis Vault — Store Submission Kit (Opera, Firefox, Edge, Chrome & Microsoft Store)



---

## 1. Upload Package & Assets

- **Browser Extension ZIP (Opera / Firefox / Edge / Chrome):**
  `dist/Aegis_v0.3.2_browser-extension.zip` *(also attached to GitHub Release `v0.3.2`)*
- **Store Screenshot (`1280×800` PNG):**
  `dist/aegis-store-screenshot-1280x800.png`
- **Icon (`128×128` PNG):**
  `browser-extension/icons/icon-128.png`
- **Privacy Policy URL:**
  `https://aegis-vault-web.onrender.com/privacy`
- **Homepage / Support URL:**
  `https://aegis-vault-web.onrender.com`
- **Source Code / Issue Tracker URL:**
  `https://github.com/DrXendria/Aegis`

---

## 2. Browser Extension Listing Copy (Opera / Firefox / Edge / Chrome)

### Name
`Aegis Vault — Offline Password Manager`

### Short Description (<= 132 chars)
`100% local autofill and auto-save for logins, credit cards, and subscriptions with the Aegis Vault desktop password manager.`

### Detailed Description
```text
Aegis Vault is a free, open-source, 100% local companion extension for the Aegis Vault desktop password manager. It fills your saved logins and payment cards and saves new credentials without ever touching a cloud server.

Key Features:
• One-Click Inline Autofill: Matching logins and saved payment cards appear right below login and checkout fields—fill username, password, card number, expiry, and CVV in a single click.
• Automatic Save Prompts: When you sign in, register a new account, enter a payment card, or subscribe to a service, Aegis offers to save it directly into your encrypted local vault—even across multi-step 2FA redirects.
• Works Even When Desktop Is Closed: No background desktop process required. Aegis keeps a locally encrypted offline cache so autofill and auto-save keep working seamlessly, then syncs newly saved items the next time you open Aegis Desktop.
• Smart Auto-Categorization: Automatically organizes saved accounts into Education, Entertainment, Work & Finance, Shopping, Gaming, or Social categories.
• Built-in Password Generator: Generate and copy strong 20-character random passwords directly from the popup.
• Strict Local Privacy: Zero cloud accounts, zero analytics, zero telemetry. Connects only to your local Aegis Vault desktop app on 127.0.0.1 using a private 32-character pairing token.

How to Connect:
1. Install and unlock Aegis Vault Desktop (Windows, macOS, or Linux) from https://aegis-vault-web.onrender.com
2. Open Profile in Aegis Desktop and copy your local pairing token.
3. Click the Aegis Vault extension icon, paste the token, and click Connect.
```

### Category
- **Opera / Edge / Chrome:** Productivity (or Privacy & Security)
- **Firefox:** Privacy & Security

---

## 3. Permissions Justification (Required by Chrome / Edge / Opera / Firefox Reviewers)

- **`storage`:** Stores the user's local pairing token and AES-256-GCM encrypted offline cache/sync queue strictly on the user's device so autofill and auto-save continue working when Aegis Desktop is closed.
- **`tabs`:** Reads the active tab's hostname to match saved credentials for the current website and displays a badge count of matching logins.
- **`alarms`:** Periodically checks if Aegis Desktop has been opened so any credentials saved while offline are synced into the desktop vault automatically.
- **`host_permissions` (`http://127.0.0.1:41937/*`):** Communicates exclusively with the user's local Aegis Vault desktop app over loopback (`127.0.0.1`) using the user's pairing token. No external servers are contacted.
- **Content script (`http://*/*`, `https://*/*`):** Detects login, checkout, and subscription forms on webpages to offer inline autofill and save prompts.

### Privacy / Data Use Disclosure
- **Does this extension collect or transmit user data to remote servers?** **No.**
- **Single Purpose:** Local autofill and auto-save for the Aegis Vault desktop password manager.
- **Remote Code:** **No** (all code is bundled inside the extension package).

---

## 4. Direct Submission Links

1. **Opera Add-ons (Free):** https://addons.opera.com/developer/
2. **Firefox Add-ons / AMO (Free):** https://addons.mozilla.org/en-US/developers/addon/submit/distribution
3. **Microsoft Edge Add-ons (Free):** https://partner.microsoft.com/en-us/dashboard/microsoftedge/overview
4. **Chrome Web Store (\$5 one-time):** https://chrome.google.com/webstore/devconsole
5. **Microsoft Store Desktop (Free Individual):** https://storedeveloper.microsoft.com

---

## 5. Microsoft Store (Desktop Win32) Quick Reference

- **App Name to Reserve:** `Aegis Vault - Password Manager`
- **Package Type:** Win32 Installer (`.msi` or `.exe`)
- **Installer URL (`.msi`):** `https://github.com/DrXendria/Aegis/releases/download/v0.3.2/Aegis_0.3.2_x64_en-US.msi`
- **Silent Install Switch (`.msi`):** `/qn` *(or for `.exe`: `/S`)*
- **License:** GPL-3.0 (Free & Open Source)
- **Privacy Policy URL:** `https://aegis-vault-web.onrender.com/privacy`
