# Implementation notes

## 2026-12-23

- Adapted the supplied FreeFair static preview into a responsive Preview Studio.
- Added command selection, copy feedback and a minimal HTML/CSS example.
- Added a dependency-free build and static asset checks.
- Generated and included `dist/`.
- Documented the supplied Edith CLI's local deployment and monitoring commands.

## Release checklist

1. Edit source files and update documentation as needed.
2. Run `npm run build` and `npm test`.
3. Open the built page and exercise the command buttons.
4. If the separate Edith CLI is available, create a local preview and inspect its printed expiry.
5. Commit source and generated output together.

## Editorial redesign

- Applied the supplied light editorial direction with local Inter and Cormorant Garamond fonts.
- Added responsive navigation, command selection, copy feedback and expandable preview notes.
- Published the built `dist/` to the existing `freefair1` Netlify project.
- Verified the live HTML and assets. Netlify adds an HTML comment at the edge.
- The Edith monitor covers local previews only.

## Public preview publisher

- Added a development wrapper that reads the project's printed localhost URL.
- Added static URL snapshots, public paths under freefair1 and local expiry monitoring.
- Verified a live preview and homepage on Netlify with HTTP 200.
- Cleanup requires a running local watcher and a successful production deploy.
