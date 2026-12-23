# Edith Server Maker CLI

Requires Node.js 20 or newer. The package provides the `freefair`, `edith` and `edith-server-maker` commands.

## Install the supplied archive

```sh
npm install --save-dev /path/to/edith-server-maker-0.9.0.tgz
npx freefair init
```

Run these commands in the project folder. Replace the archive path with its actual location. Initialization creates `freefair.config.json` and preserves an existing configuration.

## Publish a public preview

```sh
npm run build
npx freefair deploy --dir dist --ttl 60
npx freefair status
```

For a running local static page use `npx freefair deploy --url http://localhost:5173/ --ttl 60`. Dropage receives the selected frontend ZIP and returns a public URL and expiry. Public uploads are visible to anyone with the link. Dropage retains uploaded files for 30 days after upload.

## Offline export

```sh
npx freefair export --dir dist
```

This creates a portable HTML file locally. The local watcher cleans expired local exports while the computer runs.

In the full FreeFair repository, the CLI also runs directly with `npm run freefair -- deploy --dir dist --ttl 60`. No global install is needed.
