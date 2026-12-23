# FreeFair preview publisher

This CLI publishes a static snapshot under `https://freefair1.netlify.app/previews/`. It uses the installed Netlify CLI and the existing account session. It does not run a hosted backend.

Run from the repository with `npm run freefair -- deploy`, or install this folder locally and run `freefair deploy`. The configuration file is `freefair.config.json`. Set `localUrl` there, set `FREEFAIR_LOCAL_URL`, or pass `--url http://localhost:PORT/`. A successful `--url` is remembered locally for subsequent runs. Without a configured URL the CLI builds and uses `sourceDirectory`. Use `--dir dist` to explicitly select static output.

The URL mode captures one HTML page and its referenced static assets. Server-side routes, runtime API data, arbitrary navigation and dynamic imports are outside the snapshot scope. Use the built output for applications that need a build step. Vite development pages require a production build.

```sh
npm run freefair -- deploy --url http://localhost:5173/ --name my-project
npm run freefair -- status
npm run freefair -- watch --until-idle
npm run freefair -- sync
```

The default lifetime is 60 minutes. The CLI starts a local watcher after publishing. Keep the computer and watcher running so it can publish a cleanup deployment after expiry. If the computer is offline, the public files remain available until a later successful cleanup. Each publish and cleanup is a Netlify production deploy and may consume usage credits. The watcher retries failed cleanup. Run `watch --until-idle` again if it stops.

The publisher preserves the configured site root and active managed previews. It stops if the live deployment changed outside the publisher. Reconcile the local base and deployment state before continuing. Do not run multiple independent publishers against the same site. The CLI targets the configured freefair1 project only.

## Automatic development command

Run `npm run freefair -- dev --publish --name my-project` to start the project's `npm run dev` command. The wrapper reads the localhost URL printed by the dev server and publishes it once. It keeps the development command running in the terminal. Without `--publish`, it only starts the viewer.

For a server already running outside the wrapper, provide its URL once with `--url`. The publisher cannot identify an arbitrary running project without a configured or printed URL.
