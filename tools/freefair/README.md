# FreeFair portable exporter

Export a local static page as one HTML file with its CSS, scripts, images and fonts embedded. No hosting service, Netlify CLI or account is required for the export.

```sh
npm run freefair -- dev --share --name my-project
npm run freefair -- deploy --url http://localhost:5173/ --name my-project
npm run freefair -- deploy --dir dist
npm run freefair -- status
npm run freefair -- watch --until-idle
```

A successful URL is remembered in the local `.freefair/` directory. `dev --share` starts the project's dev command and reads its printed localhost URL. For an already-running server, provide its URL once. Framework dev pages may need a production build.

Every export receives a random 12-character lowercase alphanumeric ID and is saved as `<id>.html`. The ID names a local file and does not create a public hostname.

The CLI writes a portable HTML file and, when short enough, a compressed viewer link in a `.url.txt` file. Set `viewerUrl` in `freefair.config.json` to an already-hosted copy of `share.html`. The included default points at the FreeFair site, but this repository does not deploy the viewer or verify it is hosted. The link embeds the content. It is not an access-controlled or remotely deleted file.

The default 60-minute timer applies to local export cleanup and the viewer's display. The local watcher must be running for local cleanup. Shared copies and encoded payloads persist. Long links may be truncated by chat apps. Use the HTML file when a link is too long.

The CLI does not deploy to Netlify or contact its API. A viewer hosted on Netlify can still consume hosting resources when served.
