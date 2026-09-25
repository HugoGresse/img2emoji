FROM oven/bun:1.4.2-slim@sha256:cb3bbbb08e13a4a2ff400f24c7a2a1d5efa83f6ef8544d52d95a519631e2fc61 AS builder
WORKDIR /usr/local/src/img2emoji
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY tsconfig.json index.html ./
COPY src ./src
RUN bun run typecheck \
 && bun test \
 && bun run build --outDir /usr/local/share/img2emoji/web \
 && bun build --compile --minify --sourcemap src/server/main.ts --outfile /usr/local/bin/img2emoji

FROM gcr.io/distroless/base-nossl-debian13:nonroot@sha256:8c563c1fb5e120606f0d85733049775faed6192e2bd2223ef283a5393eec22b9
COPY --from=builder /usr/local/bin/img2emoji /usr/local/bin/img2emoji
COPY --from=builder /usr/local/share/img2emoji/web /usr/local/share/img2emoji/web
ENV HOST=0.0.0.0 \
    PORT=8080 \
    WEB_DIR=/usr/local/share/img2emoji/web
EXPOSE 8080
USER nonroot:nonroot
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD ["/usr/local/bin/img2emoji", "--healthcheck"]
ENTRYPOINT ["/usr/local/bin/img2emoji"]
