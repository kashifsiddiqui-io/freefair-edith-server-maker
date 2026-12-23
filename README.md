# FreeFair Deploy Maker

![Static frontend](https://img.shields.io/badge/Frontend-static-292524?style=flat-square)
![Portable export](https://img.shields.io/badge/Preview-portable_HTML-292524?style=flat-square)
![Node](https://img.shields.io/badge/Node-20%2B-292524?style=flat-square)

Preview Studio is a static HTML, CSS and JavaScript site. The separate Node CLI creates temporary Dropage previews or portable HTML exports.

## Start here

Requires Node.js 20 or newer. The included development viewer also uses Python 3.

```sh
npm run build
npm test
npm run freefair -- dev --share
```

The development wrapper reads the localhost URL printed by the project's dev command and uploads a public Dropage preview. For an already-running page, supply its URL once.

```sh
npm run freefair -- deploy --url http://localhost:5173/ --ttl 60
npm run freefair -- status
npm run freefair -- watch --until-idle
```

Use `--dir dist` to select a built folder instead. Without a URL or directory, the CLI builds and uploads the configured source directory.

## Install the CLI in another project

The repository includes [edith-server-maker-0.9.0.tgz](packages/edith-server-maker-0.9.0.tgz). Download the repository ZIP or clone it to obtain the archive. In your own project folder, use the archive’s actual path

```sh
npm install --save-dev /path/to/edith-server-maker-0.9.0.tgz
npx freefair init
npm run build
npx freefair deploy --dir dist --ttl 60
npx freefair status
```

The installed commands are `freefair`, `edith` and `edith-server-maker`. For this repository, use the npm scripts above without installing the archive. Rebuild the archive with `npm run package:cli`.

## Dropage public preview

```sh
npm run build
npm run freefair -- deploy --dir dist --ttl 60
npm run freefair -- status
```

The CLI uploads the selected static files to Dropage. For an already-running local static page, use `--url http://localhost:5173/` instead of `--dir dist`. Dropage returns a public URL such as `https://dropage.online/<id>/` and an expiry time.

Dropage offers 1h, 6h, 24h, 7d and 14d links. Its documented limit is 30 MB and 50 archive files. Public links expire at the provider's scheduled time. Files are retained for 30 days after upload. No Netlify deployment is made for new previews.

## Offline sharing

```sh
npm run freefair -- export --dir dist
```

The CLI prints a portable HTML file. Its local watcher removes expired local exports while the computer is running. An optional compressed viewer link requires an explicitly configured `viewerUrl` hosting `share.html`. Shared copies may persist.

## Architecture

```mermaid
flowchart LR
    A["Local page or dist"] --> B["FreeFair CLI"]
    B --> C["Dropage ZIP upload"]
    C --> D["Public URL"]
    B --> E["Portable HTML"]
```

See [SETUP.md](SETUP.md), [SKILL.md](SKILL.md) and [AGENTS.md](AGENTS.md) for the workflow. The frontend lives in `src/` and builds into `dist/`. The CLI lives in `tools/freefair/`.

## Checks

```sh
npm test
npm run test:publisher
```

URL mode captures a single local page and referenced static assets. Build framework applications first. Server routes, runtime APIs, unbundled module imports and external assets are outside the portable bundle scope.

See [architecture](docs/architecture.md) and [design notes](DESIGN.md).
