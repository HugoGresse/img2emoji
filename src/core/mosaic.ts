import { labDistance, rgbToLab } from './color.ts'
import type { PaletteEntry } from './palette.ts'
import { averageBlock, type Pixels } from './pixels.ts'

export interface MosaicOptions {
  columns: number
  palette: readonly PaletteEntry[]
  cellAspect?: number
  emptyCell?: string
}

export interface GridSize {
  columns: number
  rows: number
}

export const FULL_WIDTH_SPACE = '　'

export const DEFAULT_CELL_ASPECT = 1.15

export const gridSize = (
  width: number,
  height: number,
  columns: number,
  cellAspect = DEFAULT_CELL_ASPECT,
): GridSize => {
  const safeColumns = Math.max(1, Math.floor(columns))
  const cellWidth = width / safeColumns
  const rows = Math.max(1, Math.round(height / (cellWidth * cellAspect)))
  return { columns: safeColumns, rows }
}

export const nearestEntry = (
  target: PaletteEntry['lab'],
  palette: readonly PaletteEntry[],
): PaletteEntry | null => {
  let best: PaletteEntry | null = null
  let bestDistance = Number.POSITIVE_INFINITY
  for (const entry of palette) {
    const distance = labDistance(target, entry.lab)
    if (distance < bestDistance) {
      bestDistance = distance
      best = entry
    }
  }
  return best
}

export const toMosaic = (pixels: Pixels, options: MosaicOptions): string[][] => {
  const { palette, cellAspect = DEFAULT_CELL_ASPECT, emptyCell = FULL_WIDTH_SPACE } = options
  const { columns, rows } = gridSize(pixels.width, pixels.height, options.columns, cellAspect)
  const cellWidth = pixels.width / columns
  const cellHeight = pixels.height / rows

  const grid: string[][] = []
  for (let row = 0; row < rows; row++) {
    const line: string[] = []
    for (let column = 0; column < columns; column++) {
      const stats = averageBlock(
        pixels,
        column * cellWidth,
        row * cellHeight,
        (column + 1) * cellWidth,
        (row + 1) * cellHeight,
      )
      const match =
        stats && stats.coverage > 0.5 ? nearestEntry(rgbToLab(stats.color), palette) : null
      line.push(match?.emoji ?? emptyCell)
    }
    grid.push(line)
  }
  return grid
}

export const mosaicToText = (grid: readonly (readonly string[])[]): string =>
  grid.map((line) => line.join('')).join('\n')

export const toMarkdown = (text: string): string => `\`\`\`\n${text}\n\`\`\``
