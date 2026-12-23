---
name: freefair-portable-preview
description: Export a portable static FreeFair preview and monitor local cleanup without hosting deployments.
---

# FreeFair portable preview

1. Work from the folder containing `freefair.config.json`.
2. Run `npm run build` and `npm test`.
3. Use `npm run freefair -- dev --share --name my-project` to start the dev viewer and export its printed URL.
4. For an existing local server, use `npm run freefair -- deploy --url http://localhost:5173/ --name my-project`, substituting its actual URL.
5. Return the portable HTML file. A generated viewer link requires an already-hosted `share.html`; do not describe it as live without verification.
6. Each export receives a 12-character lowercase alphanumeric ID used as the HTML filename. Never invent a public subdomain from that ID.
7. Check `npm run freefair -- status`. The local watcher removes generated local exports at expiry.

The CLI makes no Netlify deployments or API calls. It cannot provision subdomains. Viewer expiry only controls display and does not erase shared payloads.
