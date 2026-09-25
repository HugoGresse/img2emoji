import { join, normalize } from 'node:path'

export interface StaticOptions {
  webDir: string
  log: (fields: Record<string, unknown>, message: string) => void
}

const IMMUTABLE_PREFIX = '/assets/'

export const resolveFilePath = (webDir: string, pathname: string): string | null => {
  const decoded = decodeURIComponent(pathname)
  const relative = normalize(decoded === '/' ? '/index.html' : decoded)
  if (relative.includes('\0') || !relative.startsWith('/')) return null
  const resolved = join(webDir, relative)
  return resolved.startsWith(webDir) ? resolved : null
}

const cacheControl = (pathname: string): string =>
  pathname.startsWith(IMMUTABLE_PREFIX) ? 'public, max-age=31536000, immutable' : 'no-cache'

export const createStaticHandler = ({ webDir, log }: StaticOptions) => {
  return async (request: Request): Promise<Response> => {
    const { pathname } = new URL(request.url)
    if (pathname === '/healthz') return new Response('ok')
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 })
    }
    const filePath = resolveFilePath(webDir, pathname)
    if (!filePath) {
      log({ pathname }, 'rejected path')
      return new Response('Bad Request', { status: 400 })
    }
    const file = Bun.file(filePath)
    if (!(await file.exists())) return new Response('Not Found', { status: 404 })
    return new Response(file, {
      headers: {
        'Cache-Control': cacheControl(pathname),
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
    })
  }
}
