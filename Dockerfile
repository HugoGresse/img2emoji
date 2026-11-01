FROM oven/bun:1.4.4-slim@sha256:1846adf22496bd711036aae8be147e57bdebbaea2e5264e3e0b5af1db187d9a4 AS builder
WORKDIR /usr/local/src/img2emoji
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY tsconfig.json index.html ./
COPY src ./src
RUN bun run typecheck \
 && bun test \
 && bun run build --outDir /usr/local/share/img2emoji/web \
 && bun build --compile --minify --sourcemap src/server/main.ts --outfile /usr/local/bin/img2emoji

FROM gcr.io/distroless/base-nossl-debian13:nonroot@sha256:e6b0f82595aa1edde72c8054de7a9dca30f0f8f54820c37a167c0ddfc21c5c67
COPY --from=builder /usr/local/bin/img2emoji /usr/local/bin/img2emoji
COPY --from=builder /usr/local/share/img2emoji/web /usr/local/share/img2emoji/web
ENV HOST=0.0.0.0 \
    PORT=8080 \
    WEB_DIR=/usr/local/share/img2emoji/web
EXPOSE 8080
USER 65532:65532
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD ["/usr/local/bin/img2emoji", "--healthcheck"]
ENTRYPOINT ["/usr/local/bin/img2emoji"]
