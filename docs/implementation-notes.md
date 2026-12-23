# Implementation notes

## Portable exports

The earlier publisher used Netlify production deployments for previews and cleanup. The portable exporter replaces that behavior with local HTML exports and optional embedded viewer links.

The old public preview may remain on the live site. Removing it would require a separate hosting change. No hosting deployment is part of the portable workflow.

The browser viewer's display timer does not delete encoded content. Use a self-contained static build for applications with dynamic server routes.

## Checks

Run `npm test` and `npm run test:publisher`. The tests cover static capture, export, local cleanup and development URL detection.
