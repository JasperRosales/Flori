import type { Wrap } from "../options"
import { alpha, darken, lighten } from "./color"

/**
 * Florist's paper and ribbon, in bouquet space: the tie is at (0, 0) and
 * the dome of heads is centred on (0, -lift) with the given radius.
 */

type Ctx = CanvasRenderingContext2D

function paperFill(ctx: Ctx, wrap: Wrap, x0: number, x1: number) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0)
  g.addColorStop(0, wrap.shade)
  g.addColorStop(0.35, wrap.paper)
  g.addColorStop(0.5, wrap.light)
  g.addColorStop(0.62, wrap.paper)
  g.addColorStop(1, darken(wrap.paper, 0.1))
  return g
}

/** Sheets fanned out behind the flowers. */
export function drawBackWrap(ctx: Ctx, wrap: Wrap, radius: number, lift: number, fan = 1) {
  const top = lift + radius * 0.95
  const half = radius * 0.72
  // A slim posy's sheets stay close together; a full dome's fan wide.
  for (const turn of [-0.3, 0.27, -0.03]) {
    ctx.save()
    ctx.rotate(turn * fan)
    ctx.shadowColor = "rgba(25, 15, 10, 0.3)"
    ctx.shadowBlur = 24 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b)
    ctx.beginPath()
    ctx.moveTo(-22, 20)
    ctx.lineTo(-half, -top + radius * 0.18)
    // A soft, slightly crumpled top edge.
    ctx.bezierCurveTo(-half * 0.5, -top - radius * 0.06, -half * 0.1, -top + radius * 0.08, 0, -top - radius * 0.02)
    ctx.bezierCurveTo(half * 0.3, -top - radius * 0.1, half * 0.7, -top + radius * 0.04, half, -top + radius * 0.16)
    ctx.lineTo(22, 20)
    ctx.closePath()
    ctx.fillStyle = paperFill(ctx, wrap, -half, half)
    ctx.fill()
    ctx.shadowColor = "transparent"
    ctx.strokeStyle = alpha(darken(wrap.paper, 0.3), 0.35)
    ctx.lineWidth = 1.2
    ctx.stroke()
    // The centre crease.
    ctx.strokeStyle = alpha(wrap.light, 0.7)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -top)
    ctx.stroke()
    ctx.restore()
  }
}

/** The front sheet, wrapped across the stems with its top edge turned over. */
export function drawFrontWrap(ctx: Ctx, wrap: Wrap, radius: number, lift: number) {
  const left: [number, number] = [-radius * 0.86, -lift + radius * 0.6]
  const right: [number, number] = [radius * 0.84, -lift + radius * 0.92]
  const k = Math.hypot(ctx.getTransform().a, ctx.getTransform().b)

  ctx.save()
  ctx.shadowColor = "rgba(25, 15, 10, 0.35)"
  ctx.shadowBlur = 30 * k
  ctx.shadowOffsetY = 8 * k
  ctx.beginPath()
  ctx.moveTo(-30, 6)
  ctx.quadraticCurveTo(left[0] * 0.55, left[1] * 0.45, left[0], left[1])
  ctx.quadraticCurveTo(0, (left[1] + right[1]) / 2 - radius * 0.06, right[0], right[1])
  ctx.quadraticCurveTo(right[0] * 0.5, right[1] * 0.4, 30, 6)
  ctx.closePath()
  ctx.fillStyle = paperFill(ctx, wrap, left[0], right[0])
  ctx.fill()
  ctx.restore()

  // Creases running down to the tie.
  ctx.strokeStyle = alpha(darken(wrap.paper, 0.25), 0.25)
  ctx.lineWidth = 1.4
  for (const t of [0.22, 0.48, 0.73]) {
    const x = left[0] + (right[0] - left[0]) * t
    const y = left[1] + (right[1] - left[1]) * t + radius * 0.06
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x * 0.4, y * 0.5, (t - 0.5) * 30, 0)
    ctx.stroke()
  }

  // The turned-over lip along the top edge.
  ctx.lineCap = "round"
  ctx.strokeStyle = wrap.light
  ctx.lineWidth = 12
  ctx.beginPath()
  ctx.moveTo(left[0] + 6, left[1] + 4)
  ctx.quadraticCurveTo(0, (left[1] + right[1]) / 2 - radius * 0.06 + 4, right[0] - 6, right[1] + 2)
  ctx.stroke()
  ctx.strokeStyle = alpha(darken(wrap.paper, 0.35), 0.35)
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(left[0] + 8, left[1] + 11)
  ctx.quadraticCurveTo(0, (left[1] + right[1]) / 2 - radius * 0.06 + 11, right[0] - 8, right[1] + 9)
  ctx.stroke()
}

/** Stem ends below the tie, and the paper gathered around them. */
export function drawGather(ctx: Ctx, wrap: Wrap, random: () => number) {
  ctx.lineCap = "round"
  for (let i = 0; i < 9; i++) {
    const x = -16 + i * 4 + (random() - 0.5) * 3
    ctx.strokeStyle = i % 2 ? "#5f7f4c" : "#6f8f58"
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(x, 60)
    ctx.lineTo(x * 1.3 + 4, 190 + random() * 40)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.moveTo(-40, -4)
  ctx.quadraticCurveTo(-30, 80, -26, 160)
  ctx.lineTo(28, 166)
  ctx.quadraticCurveTo(32, 80, 40, -4)
  ctx.closePath()
  ctx.fillStyle = paperFill(ctx, wrap, -40, 40)
  ctx.fill()
  ctx.strokeStyle = alpha(darken(wrap.paper, 0.3), 0.3)
  ctx.lineWidth = 1.2
  for (const x of [-18, -4, 12, 24]) {
    ctx.beginPath()
    ctx.moveTo(x * 1.1, 0)
    ctx.lineTo(x * 0.8, 160)
    ctx.stroke()
  }
}

function satin(ctx: Ctx, color: string, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  g.addColorStop(0, darken(color, 0.25))
  g.addColorStop(0.45, lighten(color, 0.18))
  g.addColorStop(1, darken(color, 0.2))
  return g
}

/** A tied bow. Returns where its knot is, for the tag's string. */
export function drawRibbon(ctx: Ctx, color: string) {
  const edge = darken(color, 0.4)
  const k = Math.hypot(ctx.getTransform().a, ctx.getTransform().b)
  ctx.save()
  ctx.shadowColor = "rgba(25, 15, 10, 0.35)"
  ctx.shadowBlur = 10 * k
  ctx.shadowOffsetY = 4 * k

  // Band around the gather.
  ctx.fillStyle = satin(ctx, color, 0, -14, 0, 14)
  ctx.beginPath()
  ctx.roundRect(-46, -13, 92, 26, 6)
  ctx.fill()

  // Tails, each ending in a V notch.
  for (const [dx, dy, w] of [
    [-62, 150, 26],
    [48, 168, 24],
  ]) {
    ctx.fillStyle = satin(ctx, color, 0, 0, dx, 0)
    ctx.beginPath()
    ctx.moveTo(-w / 2, 0)
    ctx.bezierCurveTo(dx * 0.2 - w / 2, dy * 0.4, dx * 0.9 - w / 2, dy * 0.6, dx - w / 2, dy)
    ctx.lineTo(dx, dy - w * 0.45)
    ctx.lineTo(dx + w / 2, dy)
    ctx.bezierCurveTo(dx * 0.9 + w / 2, dy * 0.6, dx * 0.2 + w / 2, dy * 0.4, w / 2, 0)
    ctx.closePath()
    ctx.fill()
  }

  // Loops.
  for (const side of [-1, 1]) {
    ctx.fillStyle = satin(ctx, color, 0, -50, side * 100, 30)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(side * 40, -70, side * 115, -62, side * 102, -8)
    ctx.bezierCurveTo(side * 96, 28, side * 40, 22, 0, 0)
    ctx.fill()
    ctx.shadowColor = "transparent"
    ctx.strokeStyle = alpha(edge, 0.55)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(side * 12, -4)
    ctx.bezierCurveTo(side * 40, -40, side * 85, -38, side * 82, -10)
    ctx.stroke()
    ctx.shadowColor = "rgba(25, 15, 10, 0.35)"
  }

  // Knot.
  ctx.fillStyle = satin(ctx, color, -14, -14, 14, 14)
  ctx.beginPath()
  ctx.roundRect(-15, -15, 30, 30, 9)
  ctx.fill()
  ctx.restore()
  return { x: 0, y: 6 }
}
