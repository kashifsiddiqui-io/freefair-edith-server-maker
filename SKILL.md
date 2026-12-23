---
name: freefair-preview-publisher
description: Build, publish and monitor temporary FreeFair static previews using the project CLI.
---

# FreeFair Preview Publisher

## Workflow

1. Work from the repository containing `freefair.config.json`.
2. Run `npm run build` and `npm test` after changing the frontend.
3. For a running local project, use `npm run freefair -- deploy --url http://localhost:5173/ --name my-project`, replacing the URL with the one printed by the development server.
4. To start the project and publish its printed URL automatically, use `npm run freefair -- dev --publish --name my-project`.
5. Return the printed public preview URL and expiry. Check `npm run freefair -- status`.
6. Leave the local watcher running through cleanup. Restart it with `npm run freefair -- watch --until-idle` if needed.

## Publishing notes

A successful `--url` is remembered locally. The next `deploy` reuses it. Use `--dir dist` to select static output instead. The publisher targets the configured freefair1 site and preserves its homepage and managed previews.

Each publish and cleanup uses a Netlify production deploy and may consume credits. Expired files remain public until a successful cleanup deploy. The computer and signed-in Netlify CLI session must remain available. The site has no hosted expiry backend.

Use `npm run freefair -- sync` after rebuilding homepage changes. The publisher stops if the live deployment changed outside its recorded state. See `tools/freefair/README.md` for limitations.
