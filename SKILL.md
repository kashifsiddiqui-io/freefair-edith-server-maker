---
name: freefair-preview
description: Build and share a static frontend using a temporary Dropage URL or a portable HTML export.
---

# FreeFair preview workflow

1. Work in the project root containing `freefair.config.json`. Run `npm run build`, `npm test` and `npm run test:publisher`.
2. For an approved public preview, run `npm run freefair -- deploy --dir dist --ttl 60`. The CLI uploads the selected static files as a ZIP to Dropage and returns the provider-assigned URL.
3. For an already-running local static page, use `npm run freefair -- deploy --url http://localhost:5173/ --ttl 60`. Build framework projects first when necessary.
4. Verify the returned URL loads. Report the actual URL, preview ID and provider expiry time. Use `npm run freefair -- status` to see recorded previews.
5. For offline sharing use `npm run freefair -- export --dir dist`. The local watcher cleans local exports while running.

## CLI package

The installable archive is included at `packages/edith-server-maker-0.9.0.tgz`. In another project, install it with `npm install --save-dev /path/to/edith-server-maker-0.9.0.tgz`, run `npx freefair init`, then `npx freefair deploy --dir dist --ttl 60` after building. The `edith` alias is also available. Rebuild the archive in this repository with `npm run package:cli`.

## Provider and expiry

The default public deployment provider is Dropage. No Netlify deployment or account is required for new previews. The provider assigns the random string and serves the files at `https://dropage.online/<id>/`. Do not invent a FreeFair subdomain.

Dropage expires public links on the provider's schedule. Its documented retention is 30 days after upload, even when a link expires earlier. A local watcher is unnecessary for public expiry. Shared copies can persist.

Users may separately choose Cloudflare or Netlify for their own hosting workflows. This CLI only implements Dropage uploads and offline export. Obtain approval before publishing private material or using paid services. Legacy Netlify cleanup exists solely for previously recorded drafts.

Dropage accepts 1h, 6h, 24h, 7d and 14d lifetimes, up to 30 MB and 50 archive files. Respect its rate limits. Never request secrets in chat.
