# FreeFair Deploy Maker

<p>
  <img alt="Frontend only" src="https://img.shields.io/badge/Frontend-only-87dec5?style=for-the-badge">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=222">
</p>
<p>
  <img alt="Static build" src="https://img.shields.io/badge/Build-static-31584e?style=flat-square">
  <img alt="Local preview 60 minutes" src="https://img.shields.io/badge/CLI_preview-60_minutes-31584e?style=flat-square">
  <img alt="CLI reference 0.3.0" src="https://img.shields.io/badge/Publisher-0.4.0-31584e?style=flat-square">
</p>

**Live demo:** [freefair1.netlify.app](https://freefair1.netlify.app/) · [Command reference](https://freefair1.netlify.app/#commands)

**Preview Studio** is a responsive static guide to building a FreeFair site and reviewing it with the separately supplied Edith Server Maker CLI. Explore commands in the browser, copy them to your terminal, and build a portable `dist/` folder.

For Mac installation, screenshots and the full CLI walkthrough, see [SETUP.md](SETUP.md).

## Quick start

Requires Node.js 20 or later for the build scripts. No dependencies need to be installed.

```sh
npm run build
npm test
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:8765](http://127.0.0.1:8765). The Python command is an optional local static file viewer. You can also open `dist/index.html` directly. Clipboard support depends on the browser and its context.

## Preview publishing

The FreeFair publisher snapshots a running local page and its static assets, then publishes it at a path under [freefair1.netlify.app](https://freefair1.netlify.app/). The homepage stays in place. The existing Netlify CLI session is required.

```sh
# Start this project's dev viewer and publish its printed localhost URL
npm run freefair -- dev --publish --name preview-studio

# Or capture an already running local project
npm run freefair -- deploy --url http://localhost:5173/ --name my-project

# Inspect and watch local cleanup
npm run freefair -- status
npm run freefair -- watch --until-idle
```

A successful `--url` is remembered locally. Subsequent `deploy` commands reuse it. Configure `localUrl` in `freefair.config.json` or set `FREEFAIR_LOCAL_URL` to choose a source explicitly. Use `--dir dist` for a built static folder. With no URL configured, the command builds and uses `sourceDirectory`.

The public URL takes the form `https://freefair1.netlify.app/previews/<name>-<id>/`. The [verified example](https://freefair1.netlify.app/previews/preview-studio-my04bcnw/) expires at 2026-12-23 13:37:37 UTC, subject to successful cleanup.

### Expiry and publishing

Edith starts a local watcher after publication. After 60 minutes it removes expired snapshots with a follow-up production deploy. Keep the computer and watcher running. If the watcher is offline or the deploy fails, the public files remain until cleanup succeeds. Each publication and cleanup may consume Netlify credits. No hosted expiry service is included.

The publisher preserves `siteRoot` and active managed previews and stops if the site was changed outside the publisher. Run `npm run freefair -- sync` to publish changes to the homepage while preserving active previews. See [publisher details](tools/freefair/README.md).

```mermaid
flowchart LR
    A["Local page or dist"] --> B["FreeFair snapshot"]
    B --> C["Netlify freefair1 /previews/"]
    B --> D["Edith local watcher"]
    D --> E["Cleanup deploy at expiry"]
    E --> C
```

## Architecture

| Area | Responsibility |
| --- | --- |
| `src/` | Editable HTML, CSS and browser JavaScript |
| `dist/` | Generated static website |
| `scripts/` | Dependency-free build and asset checks |
| `tools/freefair/` | Separate Node CLI for static snapshot publishing and cleanup |
| `freefair.config.json` | Existing Netlify target and local paths |
| `examples/hello/` | Minimal standalone static page |

The browser application remains static. The CLI runs on the user's computer. URL capture supports one page and referenced static assets, with limitations for server routes and runtime data.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Rebuild `dist/` from `src/` |
| `npm test` | Check static assets and build consistency |
| `npm run test:publisher` | Test snapshot and cleanup behavior with a simulated publisher |
| `npm run freefair -- deploy --dir dist` | Publish a static folder under the configured site |
| `npm run freefair -- status` | Inspect preview URLs, expiry and watcher state |
| `npm run freefair -- sync` | Publish the homepage with active managed previews |

## Examples

Open `examples/hello/index.html` for a minimal page. The main studio also demonstrates responsive cards, accessible command selectors and clipboard feedback.

## Project boundaries

The website contains no application backend, database, account flow or payment integration. The public demo is a static Netlify deployment of `dist/`. Local Edith previews remain separate. The build scripts use Node.js locally. The separate Edith CLI has its own local mediator and lifecycle.

## Further reading

- [Architecture](docs/architecture.md)
- [Implementation notes](docs/implementation-notes.md)
- [Project skill](SKILL.md)
- [Design notes](DESIGN.md)
