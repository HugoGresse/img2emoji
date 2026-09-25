import './style.css'
import { imageToPixels, loadImage } from './browser/image.ts'
import { createCanvasSampler } from './browser/sampler.ts'
import { mosaicToText, toMarkdown, toMosaic } from './core/mosaic.ts'
import {
  buildPalette,
  PALETTE_PRESETS,
  type PaletteEntry,
  type PalettePreset,
} from './core/palette.ts'
import type { Pixels } from './core/pixels.ts'

const byId = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id)
  if (!element) throw new Error(`Missing element #${id}`)
  return element as T
}

const dropzone = byId<HTMLLabelElement>('dropzone')
const fileInput = byId<HTMLInputElement>('file')
const preview = byId<HTMLImageElement>('preview')
const columnsInput = byId<HTMLInputElement>('columns')
const columnsValue = byId<HTMLOutputElement>('columns-value')
const paletteSelect = byId<HTMLSelectElement>('palette')
const fontSizeInput = byId<HTMLInputElement>('font-size')
const fontSizeValue = byId<HTMLOutputElement>('font-size-value')
const copyButton = byId<HTMLButtonElement>('copy')
const copyMarkdownButton = byId<HTMLButtonElement>('copy-markdown')
const downloadButton = byId<HTMLButtonElement>('download')
const status = byId<HTMLParagraphElement>('status')
const output = byId<HTMLPreElement>('output')

const sampleEmoji = createCanvasSampler()
const paletteCache = new Map<PalettePreset, PaletteEntry[]>()

const isPreset = (value: string): value is PalettePreset => value in PALETTE_PRESETS

const getPalette = (preset: PalettePreset): PaletteEntry[] => {
  const cached = paletteCache.get(preset)
  if (cached) return cached
  const built = buildPalette(PALETTE_PRESETS[preset], sampleEmoji)
  paletteCache.set(preset, built)
  return built
}

let pixels: Pixels | null = null
let text = ''

const render = (): void => {
  if (!pixels) return
  const preset = paletteSelect.value
  if (!isPreset(preset)) return
  const started = performance.now()
  const grid = toMosaic(pixels, {
    columns: Number(columnsInput.value),
    palette: getPalette(preset),
  })
  text = mosaicToText(grid)
  output.textContent = text
  copyButton.disabled = false
  copyMarkdownButton.disabled = false
  downloadButton.disabled = false
  const elapsed = Math.round(performance.now() - started)
  status.textContent = `${grid[0]?.length ?? 0} × ${grid.length} emojis · ${elapsed} ms`
}

const handleFile = async (file: File): Promise<void> => {
  status.textContent = 'Loading…'
  try {
    const image = await loadImage(file)
    pixels = imageToPixels(image)
    preview.src = URL.createObjectURL(file)
    preview.hidden = false
    render()
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : 'Could not load this file'
  }
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0]
  if (file) void handleFile(file)
})

for (const eventName of ['dragenter', 'dragover'] as const) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault()
    dropzone.classList.add('is-dragging')
  })
}
for (const eventName of ['dragleave', 'drop'] as const) {
  dropzone.addEventListener(eventName, () => dropzone.classList.remove('is-dragging'))
}
dropzone.addEventListener('drop', (event) => {
  event.preventDefault()
  const file = event.dataTransfer?.files[0]
  if (file) void handleFile(file)
})

document.addEventListener('paste', (event) => {
  const file = Array.from(event.clipboardData?.files ?? []).find((f) => f.type.startsWith('image/'))
  if (file) void handleFile(file)
})

columnsInput.addEventListener('input', () => {
  columnsValue.value = columnsInput.value
  render()
})
paletteSelect.addEventListener('change', render)

const applyFontSize = (): void => {
  fontSizeValue.value = fontSizeInput.value
  output.style.fontSize = `${fontSizeInput.value}px`
}
fontSizeInput.addEventListener('input', applyFontSize)
applyFontSize()

const copy = async (content: string, label: string): Promise<void> => {
  await navigator.clipboard.writeText(content)
  status.textContent = `${label} copied to clipboard`
}
copyButton.addEventListener('click', () => void copy(text, 'Mosaic'))
copyMarkdownButton.addEventListener('click', () => void copy(toMarkdown(text), 'Markdown'))

downloadButton.addEventListener('click', () => {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'mosaic.txt'
  link.click()
  URL.revokeObjectURL(link.href)
})
