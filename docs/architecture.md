# Architecture

The frontend is static HTML, CSS and browser JavaScript. The build copies `src/` to `dist/`.

```mermaid
flowchart LR
    A["Local page or dist"] --> B["FreeFair CLI"]
    B --> C["Portable HTML"]
    B --> D["Netlify draft"]
    D --> E["Public deploy URL"]
    D --> F["Local expiry watcher"]
    F --> G["Delete recorded draft"]
```

Portable exports embed supported assets. Optional viewer links contain the compressed snapshot and require a hosted viewer. A viewer timer controls display only.

Netlify previews use the installed Netlify CLI from an isolated temporary directory containing the selected static files. The watcher stores the returned deploy and site IDs locally, then requests deletion at expiry. Cleanup requires the computer, network and CLI session to remain available. Credits and traffic are governed by the Netlify account.
