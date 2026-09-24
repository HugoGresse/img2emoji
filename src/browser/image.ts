import type { Pixels } from '../core/pixels.ts'

const MAX_SOURCE_WIDTH = 512

export const loadImage = async (file: File): Promise<ImageBitmap> => {
  if (!file.type.startsWith('image/')) throw new Error(`Not an image: ${file.type || file.name}`)
  return createImageBitmap(file)
}

export const imageToPixels = (image: ImageBitmap, maxWidth = MAX_SOURCE_WIDTH): Pixels => {
  const scale = Math.min(1, maxWidth / image.width)
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))
  const canvas = new OffscreenCanvas(width, height)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas 2D context unavailable')
  context.drawImage(image, 0, 0, width, height)
  return context.getImageData(0, 0, width, height)
}
