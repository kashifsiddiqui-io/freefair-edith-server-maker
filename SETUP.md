# Mac setup and public preview guide

## Requirements

| Tool | Purpose |
| --- | --- |
| [Node.js](https://nodejs.org/en/download) 20+ and npm | Build and run the publisher |
| [Git](https://git-scm.com/download/mac) | Clone the repository |
| Netlify CLI | Publish to the existing freefair1 project using your signed-in session |
| Python 3 | Run this repository's optional development viewer |
| Safari or Chrome | View the site and preview |

## 1. Open the project

Open Terminal with Command–Space, then clone the repository.

```sh
git clone https://github.com/kashifsiddiqui-io/freefair-edith-server-maker.git
cd freefair-edith-server-maker
node --version
npm --version
npm install -g netlify-cli
netlify login
```

Use your existing Netlify account with access to freefair1. The publisher uses the CLI session and does not require a token in the repository.

## 2. Build and publish

Start the included local viewer and publish its printed localhost URL automatically.

```sh
npm run build
npm test
npm run freefair -- dev --publish --name preview-studio
```

The command prints a **Public preview** URL under `https://freefair1.netlify.app/previews/` and an expiry time. The viewer continues running in Terminal. The public snapshot remains available independently of the viewer until cleanup succeeds.

### Studio view

![Preview Studio on macOS](docs/screenshots/studio-macos.png)

## 3. Capture an existing local project

If your development server is already running, provide its URL once. Replace the example with the URL printed by your server.

```sh
npm run freefair -- deploy --url http://localhost:5173/ --name my-project
```

A successful URL is remembered in the local `.freefair/` folder. Run `npm run freefair -- deploy` to capture it again. You can also set `localUrl` in `freefair.config.json` or set `FREEFAIR_LOCAL_URL`. Use `--dir dist` to select a built folder explicitly.

The [public demo](https://freefair1.netlify.app/) remains the site homepage. The CLI publishes snapshots at separate paths. The [verified test preview](https://freefair1.netlify.app/previews/preview-studio-my04bcnw/) expires at 2026-12-23 13:37:37 UTC, subject to successful cleanup.

### Command reference

The [live command section](https://freefair1.netlify.app/#commands) offers Build, Preview and Monitor examples.

![Preview command in the Studio](docs/screenshots/commands-macos.png)

## 4. Monitor cleanup

```sh
npm run freefair -- status
npm run freefair -- watch --until-idle
```

The publisher starts Edith's local watcher automatically. Keep the computer running through expiry. The watcher removes expired snapshots with a follow-up production deploy. If the computer is offline or a deploy fails, the files remain public until cleanup succeeds. Each publish and cleanup may consume Netlify credits.

![Monitor commands in the Studio](docs/screenshots/monitor-macos.png)

## 5. Update the homepage

After editing `src/` and building, use the following command to publish the updated homepage while retaining managed previews. This requires an existing publisher state.

```sh
npm run build
npm run freefair -- sync
```

## Troubleshooting

| Issue | What to check |
| --- | --- |
| Netlify CLI fails | Confirm `netlify login` completed and the account has access to freefair1. |
| Local URL no longer works | Pass the current URL with `--url`. |
| Site changed outside the publisher | Reconcile the live homepage and local publisher state before publishing again. |
| Cleanup is pending | Check `.freefair/watch.log` and restart `watch --until-idle` if needed. |
| Dynamic content is missing | URL mode captures one HTML page and referenced static assets. Use a static build with `--dir` for more complex apps. |

## Screenshot notes

Images show the site in Chrome on macOS. They are browser viewport captures without the toolbar. Press Command–Shift–4, then Space, to capture a window on your own Mac.
