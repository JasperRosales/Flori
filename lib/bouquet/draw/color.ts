type RGB = [number, number, number]

function rgb(hex: string): RGB {
  const n = parseInt(hex.replace("#", "").slice(0, 6).padEnd(6, "0"), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function hex([r, g, b]: RGB) {
  const c = (v: number) => Math.round(Math.min(255, Math.max(0, v)))
  return `#${((c(r) << 16) | (c(g) << 8) | c(b)).toString(16).padStart(6, "0")}`
}

/** Blend a toward b by t (0 = a, 1 = b). */
export function mix(a: string, b: string, t: number) {
  const x = rgb(a)
  const y = rgb(b)
  return hex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t])
}

export const darken = (c: string, t: number) => mix(c, "#1c1410", t)
export const lighten = (c: string, t: number) => mix(c, "#fffdf8", t)

export function alpha(c: string, a: number) {
  const [r, g, b] = rgb(c)
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

/** Relative brightness, 0 to 1. */
export function luma(c: string) {
  const [r, g, b] = rgb(c)
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

/** A colour's darker edge: pale petals need more of one to read. */
export function edgeOf(c: string) {
  return darken(c, luma(c) > 0.82 ? 0.22 : 0.32)
}

/** Toward the colour multiplied by itself: deeper and more saturated. */
export function rich(c: string, t: number) {
  const [r, g, b] = rgb(c)
  return mix(c, hex([(r * r) / 255, (g * g) / 255, (b * b) / 255]), t)
}
