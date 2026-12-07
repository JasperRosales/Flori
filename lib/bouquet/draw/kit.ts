import { alpha, darken, edgeOf, lighten } from "./color"
import { paintPetal, type PetalLook } from "./petal"

/**
 * Drawing primitives the flower painters share: petal outlines in several
 * shapes, their fills, stamens, seed heads and tiny florets.
 */

export type Ctx = CanvasRenderingContext2D
export const TAU = Math.PI * 2

/**
 * round: oval with a soft tip. point: tapers to a tip. wide: spoon,
 * widest near the tip. strap: narrow ray, daisy-like. notch: a V cut in
 * the tip. fringe: toothed tip, like a pink. ruffle: a wavy edge.
 */
export type Shape = "round" | "point" | "wide" | "strap" | "notch" | "fringe" | "ruffle"

function halfWidth(shape: Shape, u: number) {
  switch (shape) {
    case "point":
      return Math.sin(Math.PI * Math.pow(u, 0.75))
    case "wide":
    case "notch":
    case "fringe":
      return Math.sqrt(u) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 4))) * 1.1
    case "strap":
      return Math.min(1, u * 5) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 10)))
    default:
      return Math.pow(Math.sin(Math.PI * u), 0.7)
  }
}

/** Traces a petal from (start, 0) out along +x to len, half-width w. */
export function petalPath(ctx: Ctx, shape: Shape, len: number, w: number, start = 0, phase = 0) {
  const steps = 18
  const top: [number, number][] = []
  // Notched and fringed tips stop short so the cut can be drawn across.
  const end = shape === "notch" || shape === "fringe" ? 0.94 : 1
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * end
    let hw = halfWidth(shape, u) * w
    if (shape === "ruffle") hw *= 1 + 0.13 * Math.sin(u * Math.PI * 7 + phase)
    top.push([start + (len - start) * u, hw])
  }
  ctx.beginPath()
  ctx.moveTo(start, 0)
  for (const [x, y] of top) ctx.lineTo(x, -y)
  const tip = top[top.length - 1]
  if (shape === "notch") {
    ctx.lineTo(len, -tip[1] * 0.6)
    ctx.lineTo(len - (len - start) * 0.1, 0)
    ctx.lineTo(len, tip[1] * 0.6)
  } else if (shape === "fringe") {
    const teeth = 5
    for (let k = 0; k <= teeth * 2; k++) {
      const y = -tip[1] + (2 * tip[1] * k) / (teeth * 2)
      ctx.lineTo(k % 2 ? tip[0] : len, y)
    }
  }
  for (let i = top.length - 1; i >= 0; i--) ctx.lineTo(top[i][0], top[i][1])
  ctx.closePath()
}

/** Darker at the base, lighter at the tip; `tip` can be another colour. */
export function petalFill(ctx: Ctx, len: number, color: string, base = 0.25, tip?: string) {
  const g = ctx.createLinearGradient(0, 0, len, 0)
  g.addColorStop(0, darken(color, base))
  g.addColorStop(0.55, color)
  g.addColorStop(1, tip ?? lighten(color, 0.12))
  return g
}

export function outline(ctx: Ctx, color: string, size: number) {
  ctx.strokeStyle = alpha(edgeOf(color), 0.5)
  ctx.lineWidth = Math.max(0.6, size * 0.018)
  ctx.stroke()
}

/** A petal of one of the shapes above, painted by petal.ts. */
export function petal(
  ctx: Ctx,
  shape: Shape,
  len: number,
  w: number,
  color: string,
  look: PetalLook & { start?: number; phase?: number } = {}
) {
  paintPetal(ctx, () => petalPath(ctx, shape, len, w, look.start ?? 0, look.phase ?? 0), len, w, color, look)
}

/** n petals evenly round the centre, drawn from the base outward. */
export function ring(
  ctx: Ctx,
  n: number,
  len: number,
  w: number,
  color: string,
  offset: number,
  random: () => number,
  options: PetalLook & { shape?: Shape; start?: number; jitter?: number; vary?: number } = {}
) {
  const shape = options.shape ?? "round"
  for (let i = 0; i < n; i++) {
    ctx.save()
    ctx.rotate(offset + (i / n) * TAU + (random() - 0.5) * (options.jitter ?? 0.12))
    const l = len * (0.92 + random() * 0.12)
    // No two petals quite the same shade.
    const tone = shift(color, (random() - 0.5) * (options.vary ?? 0.08))
    petal(ctx, shape, l, w, tone, { ...options, phase: random() * 6 })
    ctx.restore()
  }
}

/** Lighter for t > 0, darker for t < 0. */
export function shift(color: string, t: number) {
  return t >= 0 ? lighten(color, t) : darken(color, -t)
}

/** A seed head or button centre, with florets spiralled over it. */
export function seeds(ctx: Ctx, radius: number, color: string, dots: number) {
  const g = ctx.createRadialGradient(-radius * 0.2, -radius * 0.25, 0, 0, 0, radius)
  g.addColorStop(0, lighten(color, 0.2))
  g.addColorStop(1, darken(color, 0.3))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, TAU)
  ctx.fill()
  ctx.fillStyle = alpha(darken(color, 0.5), 0.55)
  for (let i = 0; i < dots; i++) {
    const d = radius * 0.9 * Math.sqrt((i + 0.5) / dots)
    const a = i * 2.39996
    ctx.beginPath()
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, radius * 0.06, 0, TAU)
    ctx.fill()
  }
}

export function dot(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

/** Filaments out from the centre, each tipped with an anther. */
export function stamens(
  ctx: Ctx,
  n: number,
  len: number,
  filament: string,
  anther: string,
  random: () => number,
  size = 1
) {
  ctx.lineCap = "round"
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + random() * 0.4
    const l = len * (0.75 + random() * 0.3)
    ctx.strokeStyle = filament
    ctx.lineWidth = Math.max(0.6, len * 0.035 * size)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l)
    ctx.stroke()
    ctx.fillStyle = anther
    ctx.beginPath()
    ctx.ellipse(Math.cos(a) * l, Math.sin(a) * l, len * 0.09 * size, len * 0.05 * size, a, 0, TAU)
    ctx.fill()
  }
}

/** A tiny five- or four-petal floret, for clusters and sprays. */
export function floret(ctx: Ctx, x: number, y: number, r: number, color: string, petals: number, rot: number, eye?: string) {
  ctx.save()
  ctx.translate(x, y)
  // A soft shadow on whatever it sits on.
  ctx.fillStyle = "rgba(40, 20, 10, 0.16)"
  ctx.beginPath()
  ctx.arc(r * 0.12, r * 0.2, r * 1.02, 0, TAU)
  ctx.fill()
  ctx.rotate(rot)
  for (let i = 0; i < petals; i++) {
    ctx.rotate(TAU / petals)
    const g = ctx.createLinearGradient(0, 0, r * 1.1, 0)
    g.addColorStop(0, darken(color, 0.22))
    g.addColorStop(0.6, i % 2 ? color : lighten(color, 0.06))
    g.addColorStop(1, lighten(color, 0.2))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(r * 0.55, 0, r * 0.55, r * 0.4, 0, 0, TAU)
    ctx.fill()
  }
  ctx.strokeStyle = alpha(edgeOf(color), 0.25)
  ctx.lineWidth = Math.max(0.4, r * 0.05)
  ctx.stroke()
  ctx.fillStyle = eye ?? darken(color, 0.35)
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.2, 0, TAU)
  ctx.fill()
  ctx.restore()
}

/** Soft contact shadow under a head. */
export function shadow(ctx: Ctx, r: number) {
  const g = ctx.createRadialGradient(r * 0.08, r * 0.16, r * 0.4, r * 0.08, r * 0.16, r * 1.25)
  g.addColorStop(0, "rgba(30, 20, 15, 0.38)")
  g.addColorStop(1, "rgba(30, 20, 15, 0)")
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(r * 0.08, r * 0.16, r * 1.25, 0, TAU)
  ctx.fill()
}
