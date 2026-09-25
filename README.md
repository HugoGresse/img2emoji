# img2emoji

Turn any image into an emoji mosaic, entirely in the browser. Drop, paste or pick an image, tune the width and palette, copy the result.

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

The `Dockerfile` builds the site and a small Bun static server into a distroless image (port 8080, `/healthz`). `docker-compose.yaml` is a Coolify 4 "Docker Compose" app: point a domain at the `app` service.

```bash
docker compose up --build
```

Locally, `bun run build && bun run start` serves `dist/` the same way.
