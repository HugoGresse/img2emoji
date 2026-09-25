import { describe, expect, test } from 'bun:test'
import { rgbToLab } from './color.ts'
import {
  FULL_WIDTH_SPACE,
  gridSize,
  mosaicToText,
  nearestEntry,
  toMarkdown,
  toMosaic,
} from './mosaic.ts'
import { buildPalette, type PaletteEntry } from './palette.ts'
import type { Pixels } from './pixels.ts'

const entry = (emoji: string, r: number, g: number, b: number): PaletteEntry => ({
  emoji,
  rgb: { r, g, b },
  lab: rgbToLab({ r, g, b }),
})

const palette = [entry('🟥', 255, 0, 0), entry('🟩', 0, 200, 0), entry('⬛', 0, 0, 0)]

describe('gridSize', () => {
  test('derives rows from the column count and cell aspect', () => {
    expect(gridSize(100, 100, 10, 1)).toEqual({ columns: 10, rows: 10 })
    expect(gridSize(100, 100, 10, 2)).toEqual({ columns: 10, rows: 5 })
  })

  test('never yields zero rows or columns', () => {
    expect(gridSize(1000, 1, 0)).toEqual({ columns: 1, rows: 1 })
  })
})

test('nearestEntry picks the closest color and null on an empty palette', () => {
  expect(nearestEntry(rgbToLab({ r: 220, g: 30, b: 30 }), palette)?.emoji).toBe('🟥')
  expect(nearestEntry(rgbToLab({ r: 0, g: 0, b: 0 }), [])).toBeNull()
})

describe('toMosaic', () => {
  test('maps each cell to the nearest emoji and empty cells to a full-width space', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255, 0, 200, 0, 255, 0, 0, 0, 255, 0, 0, 0, 0])
    const pixels: Pixels = { data, width: 2, height: 2 }
    const grid = toMosaic(pixels, { columns: 2, palette, cellAspect: 1 })
    expect(grid).toEqual([
      ['🟥', '🟩'],
      ['⬛', FULL_WIDTH_SPACE],
    ])
    expect(mosaicToText(grid)).toBe(`🟥🟩\n⬛${FULL_WIDTH_SPACE}`)
  })
})

test('buildPalette drops thin glyphs and duplicates', () => {
  const built = buildPalette(['🟥', '🟥', '·'], (emoji) =>
    emoji === '🟥'
      ? { color: { r: 255, g: 0, b: 0 }, coverage: 0.9 }
      : { color: { r: 0, g: 0, b: 0 }, coverage: 0.1 },
  )
  expect(built.map((e) => e.emoji)).toEqual(['🟥'])
})

test('toMarkdown wraps the mosaic in a fenced code block', () => {
  expect(toMarkdown('🟥🟩\n⬛⬜')).toBe('```\n🟥🟩\n⬛⬜\n```')
})
