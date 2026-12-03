# img2emoji

Turn any image into an emoji mosaic, entirely in the browser: <https://hugogresse.github.io/img2emoji/>. Drop, paste or pick an image, tune the width and palette, copy the result.

## How it works

1. The image is downscaled and read as raw pixels.
2. Each emoji of the chosen palette is drawn once on a hidden canvas to measure its average colour (alpha-weighted, thin glyphs are dropped).
3. The image is cut into a grid; each cell's average colour is matched to the nearest emoji in CIE Lab space.
4. Transparent cells become full-width spaces so the mosaic keeps its shape when pasted.

Colours are measured on the visitor's own emoji font, so the mosaic looks right on the platform it is generated on.

## Develop

```bash
bun install
bun run dev
```

```bash
bun test
bun run typecheck
bun run lint
bun run build
```

Node 26 is pinned in `.nvmrc`; Bun is pinned in `package.json`.

## Deploy

Live at <https://hugogresse.github.io/img2emoji/>.

The site is fully static. `.github/workflows/pages.yaml` builds it on every push to `main` and deploys `dist/` to GitHub Pages (Settings → Pages → Source: GitHub Actions). Asset URLs are relative (`base: './'` in `vite.config.ts`), so the same build works under `/img2emoji/` or on a custom domain.

To check the production build locally:

```bash
bun run build && bun run preview
```
