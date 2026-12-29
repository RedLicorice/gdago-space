# gdago.space

Personal site: SvelteKit (Svelte 5) + `adapter-static`, deployed to GitHub Pages by GitHub Actions.

## Develop

```sh
npm install
npm run dev        # dev server
npm run check      # type + svelte checks
npm run build      # static site into build/
npm run preview    # serve build/ locally: test this before pushing
```

## Structure

- `src/routes/`: the home page and `[slug]/`, one page per project that has a `product`.
- `src/lib/components/`: one component per page block; `product/` holds the blocks of a project page.
- `src/lib/content/`: all copy and project data, typed and bilingual (`{ en, it }`). To add a project page, write a file in `products/` and list it in `projects.ts`. Public repositories are in `repos.ts`.
- `src/lib/gfx/`: the drawings. `heroShader.ts` (rings of text, liquid chrome that takes the form of a console, a prompt and one object per project, straight on the page), `figureShader.ts` (the story's own words gathered into a figure that changes with each step), `eyeShader.ts` (the closing question inside an eye that opens on scroll), `steelShader.ts` (flowing Damascus steel behind a section, breaking up into characters under the light), `pourShader.ts`, `drawings.ts` and `mark.ts` (on the home page the etched mark dissolves into rings of letters that turn, slow down and stop where they make up the title, the button and the lines around them; run by `Pour.svelte`), `transfer.ts` (the few words that meanwhile go from the metal to the mark, on half an ellipse, over the rings that stay), `panel.ts` (where the metal and its words are on the page, and the text they stay clear of), `glsl.ts` and `stage.ts` (shader code and canvas set-up they share), `ascii.ts` (one character scene per project; on the home page `AsciiPhoto.svelte` turns it into the project photo while scrolling), `bayer.ts` and `photo.ts` (dither matrix and helpers for photos).
- `src/lib/motion.ts`: GSAP setup, reduced-motion check, run-only-while-visible ticker, `etch` for titles.
- `src/pwa/sw.ts`: the service worker. Pages come from the network first, so a release shows at once; offline they come from the cache.
- `type/`: Gdamasco, the site's own typeface, and the mark, both drawn in Python. Axis `ETCH`: 0 is polished metal, 100 brings out the layers. Install `type/requirements.txt`, run `python build.py <folder>` and `python mark.py <folder>` from inside `type/`, then copy the two `.woff2` files to `src/lib/fonts/` and the two `-etched.svg` files to `static/img/`.
- `src/lib/i18n.svelte.ts`: language state. EN by default, IT if the browser asks, a saved choice wins.
- `src/lib/theme.ts`: light and dark. Follows the system, a choice made with the toggle wins. Colours are `light-dark()` pairs in `app.css`.
- `static/img/`: pictures, WebP, metadata stripped.

## License

The code is [MIT](LICENSE). The texts in `src/lib/content/`, the typeface in `src/lib/fonts/`, the mark, the pictures in `static/img/` and the pictures made from
them (`static/og.png`) are not covered: all rights reserved, unless a caption credits someone else.

## Deploy

Push to `main`. `.github/workflows/deploy.yml` runs `check` + `build` and publishes `build/` to GitHub Pages.
Pull requests run the same checks without deploying. The custom domain lives in `static/CNAME`.
