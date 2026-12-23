# Architecture

## Website

The browser loads static HTML, CSS and JavaScript from `dist/`. The build copies `src/` to `dist/`. Command selectors and clipboard feedback run in the browser.

## Publisher

```mermaid
sequenceDiagram
    participant C as FreeFair CLI
    participant L as Local page or dist
    participant N as Netlify freefair1
    participant W as Edith local watcher
    C->>L: Read static snapshot
    C->>N: Publish homepage and managed previews
    N-->>C: Deployment confirmed
    C->>W: Start local watcher
    W->>N: Publish cleanup after expiry
```

The CLI captures a local HTML page and its referenced static assets, or copies a selected build directory. It publishes the configured homepage and active previews together. Preview state and snapshots live in the ignored `.freefair/` folder.

The watcher runs on the user's computer and retries failed cleanup. Public files remain available until a cleanup deployment succeeds. Each deploy may consume Netlify credits. Server-side routes and runtime API data are outside URL snapshot scope.

The separate Edith 0.3 local mediator can still be used for local-only previews. It does not publish to Netlify.
