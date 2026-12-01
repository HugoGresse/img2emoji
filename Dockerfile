FROM oven/bun:1.4.5-slim@sha256:b780593f3e10918cbdaec3d5a08d52224b9198069a65eb47812085c2ec007643 AS builder
WORKDIR /usr/local/src/img2emoji
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY tsconfig.json index.html ./
COPY src ./src
RUN bun run typecheck \
 && bun test \
 && bun run build --outDir /usr/local/share/img2emoji/web \
 && bun build --compile --minify --sourcemap src/server/main.ts --outfile /usr/local/bin/img2emoji

FROM gcr.io/distroless/base-nossl-debian13:nonroot@sha256:4006ac92504be607b70de01d1f64f38288c69fcd8faa820f6d3aed266ea32ac5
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
