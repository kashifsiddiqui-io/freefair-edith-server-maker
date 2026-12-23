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
  <img alt="CLI reference 0.3.0" src="https://img.shields.io/badge/CLI_reference-0.3.0-31584e?style=flat-square">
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

## Workflow

```mermaid
flowchart LR
    A["Edit src/"] --> B["npm run build"]
    B --> C["dist/ static files"]
    C --> D["View in browser"]
    C --> E["External FreeFair CLI"]
    E --> F["Local Edith preview"]
    E --> G["Status and watch"]
```

The site provides command examples and copy buttons. The external CLI creates local previews and monitors their lifecycle. The browser interface has no live connection to the mediator.

## CLI preview

Obtain the supplied `edith-server-maker-0.3.0.tgz` archive from your project materials. It is a separate tool and is not bundled in this frontend repository.

```sh
npm install --offline --no-save /absolute/path/to/edith-server-maker-0.3.0.tgz
npm run build
npx --offline freefair deploy --dir dist
npx --offline freefair status
npx --offline freefair watch --until-idle
```

The CLI prints a local URL and an expiry timestamp. Its local mediator serves a preview for 60 minutes and cleans up expired content while running. Keep the computer and mediator running for cleanup. The branded `*.preview.freefair.localhost` address is a local demonstration; use the printed loopback URL if your browser cannot resolve it.

The CLI does not provide public hosting or deploy to Netlify. The [public demo](https://freefair1.netlify.app/) is a separate static deployment of `dist/` and has no automatic one-hour expiry. Public timed previews require a separate service.

## Architecture

```mermaid
flowchart TB
    subgraph Repo["This repository"]
      S["src/index.html, style.css, app.js"]
      B["Node build script"]
      D["dist/"]
      S --> B --> D
      D --> V["Browser"]
    end
    subgraph External["Separate local CLI"]
      C["freefair deploy"]
      M["Edith local mediator"]
      W["freefair watch"]
      C --> M
      W --> M
    end
    D --> C
    M --> P["Local preview URL"]
```

| Area | Responsibility |
| --- | --- |
| `src/` | Editable HTML, CSS and browser JavaScript |
| `dist/` | Generated static website |
| `scripts/` | Dependency-free build and asset checks |
| `examples/hello/` | Minimal standalone static page |
| `SKILL.md` | Instructions for working with this project |
| `docs/` | Architecture and implementation notes |

## Commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Rebuild `dist/` from `src/` |
| `npm test` | Check required assets and build consistency |
| `npx --offline freefair deploy --dir dist` | Create a local preview with the external CLI |
| `npx --offline freefair status` | Print the local mediator status |
| `npx --offline freefair watch --until-idle` | Monitor until local previews are cleaned up |

## Examples

Open `examples/hello/index.html` for a minimal page. The main studio also demonstrates responsive cards, accessible command selectors and clipboard feedback.

## Project boundaries

The repository contains no application backend, database, account flow or payment integration. The public demo is a static Netlify deployment of `dist/`. Local Edith previews remain separate. The build scripts use Node.js locally. The separate Edith CLI has its own local mediator and lifecycle.

## Further reading

- [Architecture](docs/architecture.md)
- [Implementation notes](docs/implementation-notes.md)
- [Project skill](SKILL.md)
- [Design notes](DESIGN.md)
