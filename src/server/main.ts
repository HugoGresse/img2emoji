import { createStaticHandler } from './static.ts'

const SHUTDOWN_GRACE_MS = 8_000
const port = Number(Bun.env.PORT ?? 8080)

const log = (fields: Record<string, unknown>, message: string): void => {
  console.log(JSON.stringify({ time: new Date().toISOString(), message, ...fields }))
}

const runHealthcheck = async (): Promise<never> => {
  const healthy = await fetch(`http://127.0.0.1:${port}/healthz`, {
    signal: AbortSignal.timeout(3_000),
  })
    .then((response) => response.ok)
    .catch(() => false)
  process.exit(healthy ? 0 : 1)
}

const runServer = (): void => {
  const webDir = Bun.env.WEB_DIR ?? './dist'
  const server = Bun.serve({
    port,
    hostname: Bun.env.HOST ?? '0.0.0.0',
    fetch: createStaticHandler({ webDir, log }),
  })
  log({ port, webDir }, 'listening')

  let shuttingDown = false
  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) return
    shuttingDown = true
    log({ signal, pendingRequests: server.pendingRequests }, 'draining')
    const forceExit = setTimeout(() => void server.stop(true), SHUTDOWN_GRACE_MS)
    await server.stop()
    clearTimeout(forceExit)
    process.exit(0)
  }
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
  process.on('SIGINT', () => void shutdown('SIGINT'))
}

await (Bun.argv.includes('--healthcheck') ? runHealthcheck() : runServer())
