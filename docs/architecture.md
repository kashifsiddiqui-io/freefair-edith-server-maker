# Architecture

The frontend is static HTML, CSS and browser JavaScript. The build copies `src/` to `dist/`.

```mermaid
flowchart LR
    A["Local page or dist"] --> B["FreeFair CLI"]
    B --> C["Static ZIP"]
    C --> D["Dropage upload"]
    D --> E["Public URL and expiry"]
    B --> F["Portable HTML export"]
```

The CLI packages only the selected static output and sends it to Dropage. The provider assigns the public ID and expires the link. Local preview records contain the URL and expiry. Portable exports use a local cleanup watcher. A separately configured viewer can display compressed portable links.

Legacy Netlify cleanup remains available for previously recorded drafts. New previews do not deploy to Netlify.
