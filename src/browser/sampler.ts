import type { EmojiSampler } from '../core/palette.ts'
import { averageBlock } from '../core/pixels.ts'

const SAMPLE_SIZE = 32

export const createCanvasSampler = (): EmojiSampler => {
  const canvas = document.createElement('canvas')
  canvas.width = SAMPLE_SIZE
  canvas.height = SAMPLE_SIZE
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas 2D context unavailable')
  context.font = `${SAMPLE_SIZE * 0.85}px sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'

  return (emoji) => {
    context.clearRect(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
    context.fillText(emoji, SAMPLE_SIZE / 2, SAMPLE_SIZE / 2 + 1)
    const image = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
    return averageBlock(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
  }
}
