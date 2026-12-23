# Architecture

The website is static HTML, CSS and browser JavaScript. The Node build copies `src/` into `dist/`.

```mermaid
flowchart LR
    A["Local page or build"] --> B["CLI snapshot"]
    B --> C["Portable HTML"]
    B --> D["Optional viewer link"]
    B --> E["Local cleanup watcher"]
```

The exporter embeds supported static assets in a single HTML document. The optional link contains gzip-compressed HTML in its URL fragment. A separately hosted `share.html` can display it in a browser.

No hosted service or Netlify API integration is included. The local watcher cleans generated files only. Shared content persists in recipient copies and URL fragments. Viewer expiry is a display rule.

The CLI cannot create nested Netlify subdomains. Hosting the viewer and serving its traffic depend on the chosen provider.
