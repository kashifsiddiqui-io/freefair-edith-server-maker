# FreeFair agent guide

Read `SKILL.md` and `SETUP.md` for the preview workflow.

- Build with `npm run build` and verify with `npm test` and `npm run test:publisher`.
- Use `npm run freefair -- deploy --dir dist` for a portable offline export.
- Use `npm run freefair -- preview --site YOUR_SITE --dir dist --ttl 60` only when the user approves Netlify usage. The preview is a draft on the specified existing site.
- For a local static page use `preview --site YOUR_SITE --url http://localhost:5173/`. Report the returned public URL and scheduled cleanup time after verifying the page.
- Check `npm run freefair -- status` for `netlifyMonitoring`. Keep the local watcher running and inspect `.freefair/netlify-watch.log` if cleanup fails.
- Users can choose Cloudflare or Netlify for their own hosting workflows. This CLI supports Netlify drafts and offline exports. Do not assume a provider or create accounts without authorization.
- Never claim a local preview ID creates a public hostname. Never commit `.freefair`, `.netlify` or credentials.
