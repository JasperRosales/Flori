import { alpha, darken, edgeOf, lighten, luma, rich } from "./color"
import type { Ctx } from "./kit"

/**
 * Paints one petal so it looks like a petal and not a cut-out: light from
 * the upper left, deeper colour at the base, a paler tip, its lit side
 * brighter than the other, fine veins out from the base and a pale rim.
 * Each petal casts a soft shadow on the ones beneath it, which is what
 * makes a layered head read as layered.
 *
 * The petal is drawn along +x from the base at (0, 0) to its tip at
 * `len`, `w` either side; `trace` lays its outline as a path.
 */

export type PetalLook = {
  /** How much deeper the base is, 0 to 1. */
  base?: number
  /** Tip colour; a paler version of the petal's by default. */
  tip?: string
  /** Fine veins either side of the middle; 0 for none. */
  veins?: number
  /** A fold down the middle. */
  crease?: boolean
  /** Soft shadow onto the petals beneath. */
  drop?: boolean
  /** Strength of the pale rim, 0 to 1. */
  rim?: number
  /** Strength of the light and shade across the petal, 0 to 1. */
  relief?: number
  /** Markings, painted while clipped to the petal. */
  inside?: () => void
}

/** Toward the light, in screen space: up and to the left. */
const LIGHT_X = -0.6
const LIGHT_Y = -0.8

/** How squarely the petal's -y edge faces the light, -1 to 1. */
function facing(ctx: Ctx) {
  const m = ctx.getTransform()
  const n = Math.hypot(m.c, m.d) || 1
  return (-m.c * LIGHT_X - m.d * LIGHT_Y) / n
}

/** The base colour: richer and darker, or a cool grey-green for whites. */
export function baseOf(color: string, t: number) {
  return luma(color) > 0.85 ? darken(color, t * 0.55) : darken(rich(color, t), t * 0.55)
}

export function paintPetal(ctx: Ctx, trace: () => void, len: number, w: number, color: string, look: PetalLook = {}) {
  const m = ctx.getTransform()
  const k = Math.hypot(m.a, m.b)
  const px = len * k
  const base = look.base ?? 0.25
  const pale = luma(color) > 0.82

  ctx.save()
  trace()
  if (look.drop !== false && px > 5) {
    // Shadows ignore the transform, so they are sized in device pixels.
    ctx.shadowColor = `rgba(45, 25, 15, ${pale ? 0.2 : 0.26})`
    ctx.shadowBlur = Math.min(px * 0.14, 28)
    ctx.shadowOffsetX = -LIGHT_X * px * 0.035
    ctx.shadowOffsetY = -LIGHT_Y * px * 0.035
  }
  const g = ctx.createLinearGradient(0, 0, len, 0)
  g.addColorStop(0, baseOf(color, base))
  g.addColorStop(0.45, color)
  g.addColorStop(1, look.tip ?? lighten(color, pale ? 0.05 : 0.16))
  ctx.fillStyle = g
  ctx.fill()
  ctx.shadowColor = "transparent"

  // Too small to see any of the finish.
  if (px < 7) {
    ctx.restore()
    return
  }
  ctx.clip()

  // Light across the petal: its lit edge bright, the other in shade.
  const f = facing(ctx)
  const relief = look.relief ?? 1
  const s = ctx.createLinearGradient(0, -w, 0, w)
  const lit = alpha("#fffaf2", (0.1 + 0.22 * Math.abs(f)) * relief)
  const dim = alpha("#24140c", (0.06 + 0.14 * Math.abs(f)) * relief * (pale ? 0.7 : 1))
  s.addColorStop(0, f > 0 ? lit : dim)
  s.addColorStop(0.5, alpha("#ffffff", 0))
  s.addColorStop(1, f > 0 ? dim : lit)
  ctx.fillStyle = s
  ctx.fillRect(-len * 0.05, -w * 1.4, len * 1.1, w * 2.8)

  look.inside?.()

  const veins = look.veins ?? 3
  if (veins && px > 22) {
    ctx.strokeStyle = alpha(darken(color, 0.45), pale ? 0.1 : 0.13)
    ctx.lineWidth = Math.max(0.4, len * 0.007)
    ctx.beginPath()
    for (let i = -veins; i <= veins; i++) {
      const t = i / (veins + 0.5)
      ctx.moveTo(len * 0.03, 0)
      ctx.quadraticCurveTo(len * 0.45, t * w * 0.55, len * 0.9, t * w * 0.9)
    }
    ctx.stroke()
  }

  if (look.crease && px > 14) {
    ctx.lineCap = "round"
    ctx.strokeStyle = alpha(darken(color, 0.4), 0.22)
    ctx.lineWidth = Math.max(0.6, len * 0.016)
    ctx.beginPath()
    ctx.moveTo(len * 0.05, 0)
    ctx.lineTo(len * 0.78, 0)
    ctx.stroke()
    ctx.strokeStyle = alpha("#fffaf2", 0.22)
    ctx.beginPath()
    ctx.moveTo(len * 0.05, f > 0 ? -len * 0.018 : len * 0.018)
    ctx.lineTo(len * 0.72, f > 0 ? -len * 0.018 : len * 0.018)
    ctx.stroke()
  }

  // A pale rim just inside the edge, as the light catches it.
  const rim = look.rim ?? 1
  if (rim > 0) {
    trace()
    ctx.strokeStyle = alpha(lighten(color, 0.45), (pale ? 0.5 : 0.38) * rim)
    ctx.lineWidth = Math.max(0.8, len * 0.05)
    ctx.stroke()
  }
  ctx.restore()

  // A fine dark edge keeps it apart from the petals behind.
  trace()
  ctx.strokeStyle = alpha(edgeOf(color), pale ? 0.42 : 0.3)
  ctx.lineWidth = Math.max(0.5, len * 0.011)
  ctx.stroke()
}
