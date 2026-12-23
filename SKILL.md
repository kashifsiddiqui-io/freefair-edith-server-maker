---
name: freefair-preview
description: Build a static frontend, export it locally or create an explicitly approved Netlify draft, and monitor cleanup.
---

# FreeFair preview workflow

1. Work in the project root containing `freefair.config.json`. Run the build and tests.
2. For portable offline sharing, use `npm run freefair -- deploy --dir dist`. Return the printed HTML path and local cleanup time.
3. For an approved Netlify preview, use `npm run freefair -- preview --site YOUR_SITE --dir dist --ttl 60`. This uploads only the selected static output to a draft on the existing site. Netlify CLI must already be installed and signed in.
4. To capture an already-running local page, use `npm run freefair -- preview --site YOUR_SITE --url http://localhost:5173/ --ttl 60`. Use a production build for framework dev pages.
5. Return the actual Netlify deploy URL, deploy ID and scheduled cleanup time. Verify the URL loads. Run `npm run freefair -- status` and confirm `netlifyMonitoring` is true.
6. Keep the computer and watcher running. The watcher retries deletion of the recorded draft after expiry. Network or login failures can delay removal. Check status and logs if cleanup is pending.

## Provider choice

Users may update or host their frontend through Cloudflare or Netlify according to their preference. Cloudflare publishing is managed separately by the user or their chosen workflow. This CLI implements Netlify drafts and portable exports. Ask for approval before using paid resources or creating accounts. Never request secrets in chat.

## Limits

A local 12-character ID names an export. Netlify supplies the public deploy URL. The CLI cannot create nested subdomains. A Netlify draft can consume credits for deployment and traffic. Local cleanup does not refund credits. Public availability ends when Netlify successfully deletes the draft, which requires the watcher and an authenticated CLI. Shared copies can persist.

Run `npm run test:publisher` after CLI changes.
