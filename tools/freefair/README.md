# FreeFair preview CLI

```sh
npm run freefair -- deploy --dir dist --ttl 60
npm run freefair -- deploy --url http://localhost:5173/ --ttl 60
npm run freefair -- status
npm run freefair -- export --dir dist
```

Deploy and preview upload the selected static files as a ZIP to Dropage. The service returns the public URL and expiry. No Netlify CLI is needed for new previews.

Supported lifetimes in minutes are 60, 360, 1440, 10080 and 20160. Dropage limits archives to 30 MB and 50 files. Public links expire at the provider's scheduled time. Uploaded files are retained for 30 days after upload.

Export creates a portable HTML file locally. An optional viewer link requires an explicitly configured hosted `viewerUrl`. The local watcher removes expired local exports while running.
