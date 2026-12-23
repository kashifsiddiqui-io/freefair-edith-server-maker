# FreeFair agent guide

## Workflow

1. Work in the project root containing `freefair.config.json`.
2. Run `npm run build` and `npm test`.
3. To start a development server and export its detected local URL, run `npm run freefair -- dev --share --name my-project`.
4. For an already-running server, run `npm run freefair -- deploy --url http://localhost:5173/ --name my-project` using its actual URL. For a built folder, use `npm run freefair -- deploy --dir dist`.
5. Report the printed preview ID, portable HTML path and local cleanup time. Use `npm run freefair -- status` to inspect local exports.

## Preview IDs

Each export receives a newly generated 12-character lowercase alphanumeric ID, for example `k7m2p9x4a6bc`. The portable filename is `<id>.html`. The optional `--name` is stored as a label.

An ID is a local filename identifier. Do not present `<id>.freefair1.netlify.app` as a working public URL. This CLI does not provision hostnames or deploy to Netlify. A viewer link embeds the snapshot and requires an already-hosted compatible `share.html` at the configured viewer address. Share the portable HTML when no viewer is hosted.

The default cleanup period is 60 minutes. The local watcher removes local exports while running. Shared files and links remain usable independently. Viewer expiry controls display only.

## Changes and verification

Keep the frontend static and the CLI separate. Preserve existing export cleanup compatibility. Run `npm run test:publisher` after CLI changes. Never add hosting deployments, credential requirements or paid services without explicit user authorization.
