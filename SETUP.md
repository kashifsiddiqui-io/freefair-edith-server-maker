# Mac setup with Dropage

Install [Node.js 20 or newer](https://nodejs.org/en/download) and [Git](https://git-scm.com/download/mac). Python 3 is used by the optional development viewer. Dropage hosts the public preview and assigns its link.

## 1. Open the project

Open Terminal using Command–Space, then run

```sh
git clone https://github.com/kashifsiddiqui-io/freefair-edith-server-maker.git
cd freefair-edith-server-maker
npm run build
npm test
```

## Install in a different project

The [CLI archive](packages/edith-server-maker-0.9.0.tgz) is included in the repository ZIP under `packages/`. Open your own project folder in Terminal and install it using its actual path

```sh
npm install --save-dev /path/to/edith-server-maker-0.9.0.tgz
npx freefair init
npm run build
npx freefair deploy --dir dist --ttl 60
npx freefair status
```

The archive also provides `npx edith`. No global installation is needed. The commands in the next section work directly in the cloned FreeFair repository.

## 2. Publish a one-hour preview

```sh
npm run freefair -- deploy --dir dist --ttl 60
```

The CLI uploads the selected static build to [Dropage](https://dropage.online/) as a ZIP. Copy the **Dropage preview** URL from Terminal and open it in your browser. The provider supplies the preview ID and expiry time. No Netlify deployment is made.

To check the locally recorded previews, run

```sh
npm run freefair -- status
```

## 3. Share an existing local page

For a running static page, substitute its actual localhost address

```sh
npm run freefair -- deploy --url http://127.0.0.1:5173/ --ttl 60
```

Alternatively, start this project's development viewer and publish its detected URL

```sh
npm run freefair -- dev --share
```

Publishing makes the selected frontend publicly accessible. Dropage expires the link on its schedule. Its documentation says uploaded files are retained for 30 days. The public link can expire sooner than file deletion.

## 4. Optional manual upload

Open [Dropage](https://dropage.online/), choose the one-hour lifetime, and upload an HTML file or a ZIP containing `index.html` at its root. The CLI handles ZIP creation and upload automatically.

## Offline export

```sh
npm run freefair -- export --dir dist
```

Copy the printed portable HTML file to share it directly. Keep the Mac running for local export cleanup.

## Screenshots

The preview below was opened from a real Dropage link. That example link may have expired.

![FreeFair frontend opened from a Dropage preview](docs/screenshots/studio-macos.png)

The following command reference illustrates the build and publish steps with output from a successful upload.

![Dropage deployment commands and example output](docs/screenshots/commands-macos.png)

The status reference shows the recorded preview fields.

![Dropage preview status reference](docs/screenshots/monitor-macos.png)

The manual upload page offers a one-hour option.

![Dropage upload page](docs/screenshots/dropage-upload.png)
