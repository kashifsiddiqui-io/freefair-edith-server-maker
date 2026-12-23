---
name: freefair-preview-studio
description: Build and maintain the static FreeFair Preview Studio and use the separately supplied Edith CLI for local previews.
---

# FreeFair Preview Studio

## Project workflow

1. Edit the HTML, CSS and browser JavaScript in `src/`.
2. Run `npm run build` to regenerate `dist/`.
3. Run `npm test` to check asset references and build consistency.
4. View `dist/` with a local static file viewer.

## Local Edith preview

Use the separately supplied `edith-server-maker-0.3.0.tgz` archive. Install it locally with `npm install --offline --no-save /absolute/path/to/edith-server-maker-0.3.0.tgz`.

Run `npx --offline freefair deploy --dir dist`, then `npx --offline freefair status`. For monitoring, run `npx --offline freefair watch --until-idle`. Report the URL and expiry printed by the CLI.

The CLI runs a local mediator. Public hosting is outside this repository's scope. Keep the frontend free of server code and include the rebuilt static output with source changes.
