# Architecture

## Static application

The browser loads `index.html`, `style.css` and `app.js` using relative paths. JavaScript changes the command example and provides clipboard feedback. All page content is local to the browser.

```mermaid
sequenceDiagram
    participant B as Browser
    participant P as Static files
    B->>P: Request index.html
    P-->>B: HTML
    B->>P: Request style.css and app.js
    P-->>B: CSS and JavaScript
    B->>B: Update command examples locally
```

## Build

The dependency-free Node build copies `src/` into `dist/`. The generated directory can be viewed with any static file server. The check script verifies the required files and confirms the generated files match the source.

## External CLI

The separately distributed Edith CLI collects the selected static output and creates a preview with its local mediator. The mediator handles the one-hour lifetime and local cleanup. The CLI's status and watch commands report its state. The browser application does not communicate with the mediator.

A public preview service would require a separately operated hosting and expiry system. This repository includes no such service.
