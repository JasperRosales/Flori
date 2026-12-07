import { alpha, darken, lighten } from "./color"
import type { Ctx } from "./kit"

/**
 * What every piece of foliage is built on: a stem from (0, 0) along +x,
 * bowed sideways by `bend`, and ways to find points along it.
 */

export type Piece = {
  kind: PieceKind
  x: number
  y: number
  len: number
  angle: number
  color: string
  green: string
  slug: string
  /** False when the stem's colour is only its foliage green. */
  blooms: boolean
  random: () => number
  /** For spikes: where the florets start, at the least (0 to 1). */
  from?: number
  /** For spikes: leave off the leaves, so a crowd of stems isn't all leaf. */
  bare?: boolean
}

export type PieceKind = "spike" | "leaf" | "herb" | "fern" | "branch" | "ivy" | "tuft" | "spray"

export const TAU = Math.PI * 2

/** A stem with a soft shadow and a lit edge. Returns nothing; use along(). */
export function stem(ctx: Ctx, len: number, width: number, color: string, bend: number) {
  const m = ctx.getTransform()
  const k = Math.hypot(m.a, m.b)
  ctx.save()
  ctx.lineCap = "round"
  ctx.shadowColor = "rgba(30, 20, 15, 0.25)"
  ctx.shadowBlur = Math.min(width * 2.5 * k, 12)
  ctx.shadowOffsetY = width * 0.6 * k
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(len * 0.5, bend, len, bend * 0.6)
  ctx.stroke()
  ctx.restore()
  if (width * k < 2) return
  ctx.strokeStyle = alpha(lighten(color, 0.4), 0.45)
  ctx.lineWidth = width * 0.3
  ctx.beginPath()
  ctx.moveTo(0, -width * 0.2)
  ctx.quadraticCurveTo(len * 0.5, bend - width * 0.2, len, bend * 0.6 - width * 0.2)
  ctx.stroke()
}

/** Point on the stem drawn by stem(), t from 0 to 1. */
export function along(len: number, bend: number, t: number): [number, number] {
  const x = 2 * (1 - t) * t * len * 0.5 + t * t * len
  const y = 2 * (1 - t) * t * bend + t * t * bend * 0.6
  return [x, y]
}

/** The stem's direction at t, in radians. */
export function heading(len: number, bend: number, t: number) {
  const dx = 2 * (1 - t) * len * 0.5 + 2 * t * (len - len * 0.5)
  const dy = 2 * (1 - t) * bend + 2 * t * (bend * 0.6 - bend)
  return Math.atan2(dy, dx)
}

/** Moves to the point t along the stem and turns to face along it. */
export function onStem(ctx: Ctx, len: number, bend: number, t: number) {
  const [x, y] = along(len, bend, t)
  ctx.translate(x, y)
  ctx.rotate(heading(len, bend, t))
}

/** A short side twig from the current point, out along +x. */
export function twig(ctx: Ctx, len: number, width: number, color: string, curl: number) {
  ctx.lineCap = "round"
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(len * 0.5, curl * 0.4, len, curl)
  ctx.stroke()
}

/** A round berry or bud with a highlight. */
export function berry(ctx: Ctx, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r)
  g.addColorStop(0, lighten(color, 0.45))
  g.addColorStop(0.5, color)
  g.addColorStop(1, darken(color, 0.35))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
  ctx.fillStyle = alpha("#ffffff", 0.55)
  ctx.beginPath()
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, TAU)
  ctx.fill()
}
