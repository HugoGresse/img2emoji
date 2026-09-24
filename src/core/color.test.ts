import { describe, expect, test } from 'bun:test'
import { labDistance, rgbToHex, rgbToLab } from './color.ts'

describe('rgbToLab', () => {
  test('white maps to L=100 with neutral chroma', () => {
    const lab = rgbToLab({ r: 255, g: 255, b: 255 })
    expect(lab.l).toBeCloseTo(100, 0)
    expect(Math.abs(lab.a)).toBeLessThan(0.5)
    expect(Math.abs(lab.b)).toBeLessThan(0.5)
  })

  test('black maps to L=0', () => {
    expect(rgbToLab({ r: 0, g: 0, b: 0 }).l).toBeCloseTo(0, 1)
  })

  test('pure red has positive a and b', () => {
    const lab = rgbToLab({ r: 255, g: 0, b: 0 })
    expect(lab.a).toBeGreaterThan(50)
    expect(lab.b).toBeGreaterThan(30)
  })
})

describe('labDistance', () => {
  test('is zero for identical colors and symmetric', () => {
    const p = rgbToLab({ r: 10, g: 200, b: 30 })
    const q = rgbToLab({ r: 200, g: 10, b: 30 })
    expect(labDistance(p, p)).toBe(0)
    expect(labDistance(p, q)).toBeCloseTo(labDistance(q, p))
  })

  test('ranks a near shade closer than a far hue', () => {
    const red = rgbToLab({ r: 255, g: 0, b: 0 })
    const darkRed = rgbToLab({ r: 200, g: 0, b: 0 })
    const blue = rgbToLab({ r: 0, g: 0, b: 255 })
    expect(labDistance(red, darkRed)).toBeLessThan(labDistance(red, blue))
  })
})

test('rgbToHex pads and rounds', () => {
  expect(rgbToHex({ r: 0, g: 15.6, b: 255 })).toBe('#0010ff')
})
