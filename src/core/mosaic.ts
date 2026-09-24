import { labDistance, type Rgb, rgbToLab } from './color.ts'
import type { PaletteEntry } from './palette.ts'
import { averageBlock, type Pixels } from './pixels.ts'

export interface MosaicOptions {
  columns: number
  palette: readonly PaletteEntry[]
  cellAspect?: number
  emptyCell?: string
  dither?: boolean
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

const MIN_CELL_COVERAGE = 0.5

const cellColors = (pixels: Pixels, columns: number, rows: number): (Rgb | null)[][] => {
  const cellWidth = pixels.width / columns
  const cellHeight = pixels.height / rows
  const cells: (Rgb | null)[][] = []
  for (let row = 0; row < rows; row++) {
    const line: (Rgb | null)[] = []
    for (let column = 0; column < columns; column++) {
      const stats = averageBlock(
        pixels,
        column * cellWidth,
        row * cellHeight,
        (column + 1) * cellWidth,
        (row + 1) * cellHeight,
      )
      line.push(stats && stats.coverage > MIN_CELL_COVERAGE ? stats.color : null)
    }
    cells.push(line)
  }
  return cells
}

const clampChannel = (value: number): number => Math.min(255, Math.max(0, value))

const FLOYD_STEINBERG: readonly [dx: number, dy: number, weight: number][] = [
  [1, 0, 7 / 16],
  [-1, 1, 3 / 16],
  [0, 1, 5 / 16],
  [1, 1, 1 / 16],
]

const spreadError = (cells: (Rgb | null)[][], column: number, row: number, error: Rgb): void => {
  for (const [dx, dy, weight] of FLOYD_STEINBERG) {
    const neighbour = cells[row + dy]?.[column + dx]
    if (!neighbour) continue
    neighbour.r = clampChannel(neighbour.r + error.r * weight)
    neighbour.g = clampChannel(neighbour.g + error.g * weight)
    neighbour.b = clampChannel(neighbour.b + error.b * weight)
  }
}

export const toMosaic = (pixels: Pixels, options: MosaicOptions): string[][] => {
  const {
    palette,
    cellAspect = DEFAULT_CELL_ASPECT,
    emptyCell = FULL_WIDTH_SPACE,
    dither = false,
  } = options
  const { columns, rows } = gridSize(pixels.width, pixels.height, options.columns, cellAspect)
  const cells = cellColors(pixels, columns, rows)

  return cells.map((line, row) =>
    line.map((color, column) => {
      if (!color) return emptyCell
      const match = nearestEntry(rgbToLab(color), palette)
      if (!match) return emptyCell
      if (dither) {
        spreadError(cells, column, row, {
          r: color.r - match.rgb.r,
          g: color.g - match.rgb.g,
          b: color.b - match.rgb.b,
        })
      }
      return match.emoji
    }),
  )
}

export const mosaicToText = (grid: readonly (readonly string[])[]): string =>
  grid.map((line) => line.join('')).join('\n')
