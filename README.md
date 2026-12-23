# FreeFair Deploy Maker

![Static frontend](https://img.shields.io/badge/Frontend-static-292524?style=flat-square)
![Portable export](https://img.shields.io/badge/Preview-portable_HTML-292524?style=flat-square)
![Node](https://img.shields.io/badge/Node-20%2B-292524?style=flat-square)

Preview Studio is a static HTML, CSS and JavaScript site. The separate Node CLI exports portable HTML or creates an explicitly requested Netlify draft.

## Start here

Requires Node.js 20 or newer. The included development viewer also uses Python 3.

```sh
npm run build
npm test
npm run freefair -- dev --share --name my-project
```

The development wrapper reads the localhost URL printed by the project's dev command and exports it. For an already-running page, supply its URL once.

```sh
npm run freefair -- deploy --url http://localhost:5173/ --name my-project
npm run freefair -- status
npm run freefair -- watch --until-idle
```

A successful URL is remembered locally. Use `--dir dist` to select a built folder instead. Without a configured URL, the CLI builds and exports the configured source directory.

## Netlify preview

Install and sign in to the Netlify CLI using your own account, then choose an existing site.

```sh
npm run build
npm run freefair -- preview --site freefair1 --dir dist --ttl 60
npm run freefair -- status
```

For a running static page use `--url http://localhost:5173/` in place of `--dir dist`. The CLI prints the actual draft URL and scheduled cleanup time. Keep the computer and watcher running. Deletion is retried if it fails and may occur later than scheduled. Netlify usage can consume credits. The production site is unchanged.

## Share the result

Each export receives an automatic 12-character lowercase alphanumeric preview ID, such as `k7m2p9x4a6bc`. Its filename is `<id>.html`. The CLI prints the ID and a **Portable HTML** file path. Copy that file to your recipient. It opens directly in a browser and includes the supported static assets.

The CLI can also write a compressed viewer link to a `.url.txt` file. It points to the configured `viewerUrl`, which defaults to `https://freefair1.netlify.app/share.html`. **That viewer is not deployed by this project and the default URL is not currently verified as live.** A host must already serve `share.html` for the link to work. Long links may be truncated by messaging apps. The CLI does not contact the viewer host.

The link contains the snapshot itself. The viewer stops displaying it after the encoded time, but anyone with the link can retain or decode the content. This is not server-enforced deletion. Edith's local watcher removes generated local exports after the chosen period while it runs. Copies sent elsewhere remain.

## Domain and cost limits

This CLI cannot create `randomtext.freefair1.netlify.app`. Netlify controls the `netlify.app` domain, and the existing site name does not grant control of nested subdomains. A static site cannot provision new hostnames.

The portable export command performs no Netlify deploy or API call. The explicit preview command uses your signed-in Netlify CLI. Hosting a viewer on Netlify, serving it to visitors, or deploying changes can still use Netlify resources under the applicable plan. Use the portable HTML file when no hosting usage is acceptable.

## Architecture

```mermaid
flowchart LR
    A["Local page or dist"] --> B["FreeFair static bundle"]
    B --> C["Portable HTML file"]
    B --> D["Optional compressed viewer link"]
    B --> E["Edith local cleanup watcher"]
```

| Path | Purpose |
| --- | --- |
| `src/` | Editable static Studio and optional `share.html` viewer |
| `dist/` | Generated static files |
| `tools/freefair/` | Local export CLI and tests |
| `freefair.config.json` | Export settings and optional viewer address |
| `SETUP.md` | Mac setup and troubleshooting |
| `SKILL.md` | Agent workflow |
| `AGENTS.md` | Instructions for coding agents |

## Checks

```sh
npm test
npm run test:publisher
```

URL mode captures a single local page and referenced static assets. Build framework applications first. Server routes, runtime APIs, unbundled module imports and external assets are outside the portable bundle scope.

See [architecture](docs/architecture.md) and [design notes](DESIGN.md).
