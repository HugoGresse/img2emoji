import type { Rgb } from './color.ts'

export interface Pixels {
  readonly data: Uint8ClampedArray
  readonly width: number
  readonly height: number
}

export interface BlockStats {
  color: Rgb
  coverage: number
}

export const averageBlock = (
  pixels: Pixels,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): BlockStats | null => {
  const xStart = Math.max(0, Math.floor(x0))
  const yStart = Math.max(0, Math.floor(y0))
  const xEnd = Math.min(pixels.width, Math.ceil(x1))
  const yEnd = Math.min(pixels.height, Math.ceil(y1))
  if (xEnd <= xStart || yEnd <= yStart) return null

  let r = 0
  let g = 0
  let b = 0
  let alphaSum = 0
  for (let y = yStart; y < yEnd; y++) {
    let offset = (y * pixels.width + xStart) * 4
    for (let x = xStart; x < xEnd; x++) {
      const alpha = pixels.data[offset + 3] ?? 0
      if (alpha > 0) {
        r += (pixels.data[offset] ?? 0) * alpha
        g += (pixels.data[offset + 1] ?? 0) * alpha
        b += (pixels.data[offset + 2] ?? 0) * alpha
        alphaSum += alpha
      }
      offset += 4
    }
  }
  if (alphaSum === 0) return null
  const area = (xEnd - xStart) * (yEnd - yStart)
  return {
    color: { r: r / alphaSum, g: g / alphaSum, b: b / alphaSum },
    coverage: alphaSum / (area * 255),
  }
}
