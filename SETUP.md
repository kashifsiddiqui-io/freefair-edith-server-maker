# Mac setup

Install [Node.js](https://nodejs.org/en/download) 20 or newer and [Git](https://git-scm.com/download/mac). Python 3 is used by the included development viewer.

## Open the project

Open Terminal using Command–Space, then run

```sh
git clone https://github.com/kashifsiddiqui-io/freefair-edith-server-maker.git
cd freefair-edith-server-maker
npm run build
npm test
```

## Export a preview

```sh
npm run freefair -- dev --share --name my-project
```

This starts the local viewer and exports the URL it prints. Alternatively, provide an existing local URL once

```sh
npm run freefair -- deploy --url http://localhost:5173/ --name my-project
```

The CLI automatically assigns a 12-character preview ID. Copy the printed **Portable HTML** file to share it. The ID does not create a public subdomain. No Netlify account or deployment is needed. To export a build directly, use `npm run freefair -- deploy --dir dist`.

## Netlify draft preview

Install the official Netlify CLI and sign in with an account that can deploy to your existing site. Then run

```sh
npm run build
npm run freefair -- preview --site freefair1 --dir dist --ttl 60
npm run freefair -- status
```

The CLI prints a public draft URL. Keep the Mac awake and the watcher running for scheduled deletion. Check `.freefair/netlify-watch.log` if cleanup fails. Netlify may charge credits for usage. The production URL stays unchanged.

## Optional viewer links

The CLI writes an optional `.url.txt` file containing a compressed snapshot in the URL fragment. It works only if the configured `viewerUrl` already hosts the supplied `share.html`. The default FreeFair viewer has not been deployed by this project. Hosting and traffic can incur costs at the chosen host.

The viewer's display timer does not erase shared content. Anyone with the link can retain the encoded snapshot. The default local cleanup period is 60 minutes.

## Monitor local cleanup

```sh
npm run freefair -- status
npm run freefair -- watch --until-idle
```

The CLI starts a local watcher by default. Keep the computer running for cleanup. Shared copies remain available independently.

## Troubleshooting

- If a development page needs a build, run its build command and export with `--dir dist`.
- If the viewer link is too long, share the HTML file.
- If a viewer link fails, confirm its configured host serves `share.html` and the browser supports gzip decompression.
- External assets, unbundled module imports and server-dependent routes need a self-contained static build.

## Screenshots

These macOS Chrome captures show the Studio interface from the earlier hosted version. The current source contains the portable-export workflow described above.

![Studio view](docs/screenshots/studio-macos.png)
![Command reference](docs/screenshots/commands-macos.png)
