import { describe, expect, test } from 'bun:test'
import { averageBlock, type Pixels } from './pixels.ts'

const makePixels = (width: number, height: number, fill: (x: number, y: number) => number[]) => {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      data.set(fill(x, y), (y * width + x) * 4)
    }
  }
  return { data, width, height } satisfies Pixels
}

describe('averageBlock', () => {
  test('averages an opaque block', () => {
    const pixels = makePixels(2, 1, (x) => (x === 0 ? [0, 0, 0, 255] : [255, 255, 255, 255]))
    const stats = averageBlock(pixels, 0, 0, 2, 1)
    expect(stats?.color).toEqual({ r: 127.5, g: 127.5, b: 127.5 })
    expect(stats?.coverage).toBe(1)
  })

  test('ignores transparent pixels and reports coverage', () => {
    const pixels = makePixels(2, 2, (x, y) =>
      x === 0 && y === 0 ? [255, 0, 0, 255] : [0, 0, 0, 0],
    )
    const stats = averageBlock(pixels, 0, 0, 2, 2)
    expect(stats?.color).toEqual({ r: 255, g: 0, b: 0 })
    expect(stats?.coverage).toBe(0.25)
  })

  test('returns null for a fully transparent or empty block', () => {
    const pixels = makePixels(2, 2, () => [9, 9, 9, 0])
    expect(averageBlock(pixels, 0, 0, 2, 2)).toBeNull()
    expect(averageBlock(pixels, 1, 1, 1, 1)).toBeNull()
  })

  test('clamps fractional bounds to the image', () => {
    const pixels = makePixels(3, 3, (x) => [x * 100, 0, 0, 255])
    const stats = averageBlock(pixels, 1.2, -5, 99, 1)
    expect(stats?.color.r).toBe(150)
  })
})
