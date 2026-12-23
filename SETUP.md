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

## Publish a temporary preview

```sh
npm run build
npm run freefair -- deploy --dir dist --ttl 60
npm run freefair -- status
```

The CLI uploads the static output to Dropage and prints its public URL and expiry. For a running local static page, use `--url http://localhost:5173/` instead of `--dir dist`. The provider handles link expiry. Its files are retained for 30 days after upload.

## Export offline

```sh
npm run freefair -- export --dir dist
```

Copy the printed portable HTML file to share it directly. Keep the Mac running for local cleanup. Cloudflare and Netlify hosting can be managed separately by the project owner.

## Screenshots

These macOS Chrome captures show the Studio interface from the earlier hosted version. The current source contains the portable-export workflow described above.

![Studio view](docs/screenshots/studio-macos.png)
![Command reference](docs/screenshots/commands-macos.png)
