export interface Rgb {
  r: number
  g: number
  b: number
}

export interface Lab {
  l: number
  a: number
  b: number
}

const D65 = { x: 0.95047, y: 1, z: 1.08883 } as const

const linearize = (channel: number): number => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const labCurve = (t: number): number => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)

export const rgbToLab = ({ r, g, b }: Rgb): Lab => {
  const rl = linearize(r)
  const gl = linearize(g)
  const bl = linearize(b)
  const x = (rl * 0.4124 + gl * 0.3576 + bl * 0.1805) / D65.x
  const y = (rl * 0.2126 + gl * 0.7152 + bl * 0.0722) / D65.y
  const z = (rl * 0.0193 + gl * 0.1192 + bl * 0.9505) / D65.z
  const fx = labCurve(x)
  const fy = labCurve(y)
  const fz = labCurve(z)
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) }
}

export const labDistance = (p: Lab, q: Lab): number => {
  const dl = p.l - q.l
  const da = p.a - q.a
  const db = p.b - q.b
  return Math.sqrt(dl * dl + da * da + db * db)
}

export const rgbToHex = ({ r, g, b }: Rgb): string =>
  `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`
