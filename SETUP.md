# Mac setup and CLI guide

This guide walks through building Preview Studio, viewing it on a Mac, and using the separately supplied Edith Server Maker CLI for a local preview.

## Packages and tools

| Tool or package | Purpose |
| --- | --- |
| [Git](https://git-scm.com/download/mac) | Clone the repository |
| [Node.js](https://nodejs.org/en/download) and npm | Run the build and CLI. The project requires Node.js 20 or newer. Choose a supported LTS release. |
| Safari or Chrome | View the local website |
| `edith-server-maker-0.3.0.tgz` | Separate Edith CLI archive supplied with the FreeFair project materials |
| Python 3, optional | Serve static files for a basic local view |

The CLI archive is not included in this frontend repository. Obtain it from the supplied `freefair1-ready/cli/` folder or the matching `edith-mvp` package materials. The repository itself has no application backend.

## View the public demo

Open [FreeFair Preview Studio](https://freefair1.netlify.app/) or jump to the [command reference](https://freefair1.netlify.app/#commands). The public demo is a static site. Edith CLI previews use separate local URLs.

## 1. Open the repository

On your Mac, open Terminal using Spotlight (Command–Space, then type **Terminal**). Clone the project and enter its folder.

```sh
git clone https://github.com/kashifsiddiqui-io/freefair-edith-server-maker.git
cd freefair-edith-server-maker
node --version
npm --version
```

If Node.js is missing, install a supported LTS release from the Node.js download page and reopen Terminal.

## 2. Build and view

```sh
npm run build
npm test
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:8765/](http://127.0.0.1:8765/) in Safari or Chrome. Use Control–C in Terminal to stop this optional file viewer.

### Studio view

![Preview Studio page in Chrome on macOS](docs/screenshots/studio-macos.png)

## 3. Install the supplied CLI

Place the supplied archive in Downloads, or replace the path below with its actual location. The command installs the local archive without a registry download or a package lock change.

```sh
npm install --offline --no-save --package-lock=false "$HOME/Downloads/edith-server-maker-0.3.0.tgz"
```

## 4. Create and view a local preview

From the repository folder, run

```sh
npm run build
npx --offline freefair deploy --dir dist
```

The CLI prints a **Preview** URL, a branded local URL and an expiry timestamp. Open the printed loopback URL in your browser. The preview lasts one hour from creation while the local mediator is available.

The redesign’s local Edith demonstration used this command reference URL

[http://127.0.0.1:14318/p/b1c1dcb9-49bf-433a-a99c-61df6331689d/#commands](http://127.0.0.1:14318/p/b1c1dcb9-49bf-433a-a99c-61df6331689d/#commands)

This address works only on the computer running that preview and expires. Create a fresh preview and append `#commands` to its printed URL to open the command section.

### Command reference

Select **Preview** to see the deploy command. Use **Copy commands** to copy the selected example.

![Preview command selected in the Studio](docs/screenshots/commands-macos.png)

## 5. Monitor with Edith

```sh
npx --offline freefair status
npx --offline freefair watch --until-idle
```

The watch command prints local status until previews have been cleaned up. Keep the computer and mediator running through expiry. Use Control–C to stop the watch display. Select **Monitor** in the page's command reference to see these commands.

![Monitor commands selected in the Studio](docs/screenshots/monitor-macos.png)

## Screenshot notes

The images are browser viewport captures of the local Studio running in Chrome on macOS. They show page content and omit the browser toolbar. To capture your own window, press Command–Shift–4, then Space, and click the window. Command–Shift–5 opens the screenshot options.

## Troubleshooting

| Issue | What to check |
| --- | --- |
| `node` or `npm` is missing | Install Node.js LTS and reopen Terminal. |
| Archive not found | Check the filename and use its actual path in the install command. |
| Preview URL no longer opens | Create a new preview. Local URLs expire and require the mediator to be running. |
| Branded hostname does not open | Use the printed `127.0.0.1` Preview URL. |
| Copy button fails | Select and copy the command text manually. |
| Port 8765 is in use | Choose another port for the optional Python viewer. |

## Scope

FreeFair deploy creates a local preview. It does not publish a public URL or deploy to Netlify. The Studio page is static and does not show live monitor status. Use the terminal for Edith status and cleanup.
