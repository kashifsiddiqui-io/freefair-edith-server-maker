# FreeFair agent guide

Read `SKILL.md` and `SETUP.md` for the workflow.

- Build and verify with `npm run build`, `npm test` and `npm run test:publisher`.
- With user approval for public sharing, run `npm run freefair -- deploy --dir dist --ttl 60`. This uploads the selected static output to Dropage.
- Use `--url http://localhost:5173/` instead of `--dir dist` for an existing local static page.
- Report the actual provider URL and expiry. Dropage manages public expiry. Files are retained by the provider for 30 days.
- Use `export` for offline HTML. Keep `.freefair` local.
- Cloudflare and Netlify can be used separately by the project owner. Legacy Netlify cleanup supports drafts created before the switch.

The standalone CLI archive is `packages/edith-server-maker-0.9.0.tgz`. For another project, install the archive locally with npm, run `npx freefair init`, then use `npx freefair deploy --dir dist --ttl 60` after building. Rebuild the archive with `npm run package:cli` whenever the CLI changes.
