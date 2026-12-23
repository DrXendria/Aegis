# Aegis website

This Angular SSR site serves the download page, guides and browser tools. The desktop vault and browser extension run independently of the website.

Use Node.js 24 and run these commands from the website directory.

```sh
npm ci
npm run build
npm run serve:ssr:aegis-web
```

Open http://localhost:4000. Use `npm start` for UI development. The production SSR server provides `/api/latest-release`.

## Release checklist

1. Update the desktop and extension versions in [src/releases.ts](src/releases.ts). Verify the asset names on GitHub.
2. Check the first HTML response and the hydrated page. Desktop downloads use stable desktop tags. Extension tags have their own ZIP link. If the macOS installer is missing, the page links to GitHub releases.
3. Check Turkish and English previews in both themes. Use synthetic vault data only.
4. Keep the localized [offline access text](src/app/pages/offline-access.ts) consistent with the extension and [security policy](../SECURITY.md).
