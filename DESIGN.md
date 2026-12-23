# Preview Studio design

## Direction

The redesign follows the supplied editorial direction. The canvas is off-white, with warm near-black text, fine dividers, generous spacing and restrained pill actions. Soft mint, peach, lavender, sky and rose blooms provide atmosphere around the hero.

## Type

Cormorant Garamond at weight 300 supplies the light editorial display face. Inter at 400, 500 and 600 handles body text and controls. The supplied brief identifies Waldenburg Light as licensed, so this implementation uses an open-source light serif. Font licenses are included in `src/fonts/` and the static build.

## Layout and interaction

- The centered hero leads to the workflow and command reference.
- Three cards explain build, preview and monitoring.
- Command selectors update the terminal example and the copy action.
- Navigation collapses on smaller screens. The page includes keyboard focus states and reduced-motion support.
- The earlier public demo was hosted at freefair1.netlify.app. The portable export workflow does not deploy it.

## Build

Edit `src/`, run `npm run build`, then `npm test`. The build copies the static files into `dist/`. Edith's local mediator remains a separate CLI tool.
