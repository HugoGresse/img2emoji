import { describe, expect, test } from 'bun:test'
import { resolveFilePath } from './static.ts'

describe('resolveFilePath', () => {
  test('maps the root to index.html', () => {
    expect(resolveFilePath('/srv/web', '/')).toBe('/srv/web/index.html')
  })

  test('keeps asset paths inside the web dir', () => {
    expect(resolveFilePath('/srv/web', '/assets/app.js')).toBe('/srv/web/assets/app.js')
  })

  test('refuses traversal and null bytes', () => {
    expect(resolveFilePath('/srv/web', '/../etc/passwd')).toBe('/srv/web/etc/passwd')
    expect(resolveFilePath('/srv/web', '/%00')).toBeNull()
  })
})
