# FreeFair preview CLI

Export a portable HTML file or create an explicitly approved Netlify draft from static output.

```sh
npm run freefair -- deploy --dir dist
npm run freefair -- preview --site freefair1 --dir dist --ttl 60
npm run freefair -- preview --site freefair1 --url http://localhost:5173/ --ttl 60
npm run freefair -- status
```

Netlify previews require an existing site and an installed, signed-in Netlify CLI. Set `FREEFAIR_NETLIFY_BIN` if the executable is outside your command path. The preview command creates a draft without publishing to the production URL. Netlify assigns the public URL.

The local watcher attempts to delete each recorded draft after the requested period. Keep the computer running and the Netlify CLI signed in. Failures are retried, so expiry is best effort. Deploys and traffic may use Netlify credits.

The offline command creates a 12-character filename ID. Its optional viewer link requires an already-hosted compatible `share.html`. Viewer expiry controls display only and does not erase shared copies.
