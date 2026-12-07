import { alpha, darken, lighten } from "./color"
import type { Paint } from "./bloom"
import { TAU, dot, petal, type Ctx } from "./kit"
import { paintPetal } from "./petal"

/**
 * Flowers seen from the side: tulip, calla, the nodding bells, freesia,
 * thistle and bird of paradise. Each points up, toward -y; heads.ts turns
 * it to face away from the ribbon.
 */

export const STEM = "#5f7f4c"

/** A short length of stem below the head, lit down one side. */
export function stub(ctx: Ctx, from: number, to: number, w: number) {
  ctx.lineCap = "round"
  ctx.strokeStyle = STEM
  ctx.lineWidth = w
  ctx.beginPath()
  ctx.moveTo(0, from)
  ctx.lineTo(0, to)
  ctx.stroke()
  ctx.strokeStyle = alpha("#d8e6b8", 0.35)
  ctx.lineWidth = w * 0.3
  ctx.beginPath()
  ctx.moveTo(-w * 0.2, from)
  ctx.lineTo(-w * 0.2, to)
  ctx.stroke()
}

/** Turns the frame so +x runs up from (0, y): petal.ts paints along +x. */
function upFrom(ctx: Ctx, x: number, y: number, tilt = 0) {
  ctx.translate(x, y)
  ctx.rotate(-Math.PI / 2 + tilt)
}

/** A cupped petal from its base along +x, widest a third of the way up. */
function cup(ctx: Ctx, len: number, w: number, point = 0.15) {
  return () => {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(len * 0.25, -w * 1.15, len * 0.88, -w * (1 - point), len, 0)
    ctx.bezierCurveTo(len * 0.88, w * (1 - point), len * 0.25, w * 1.15, 0, 0)
    ctx.closePath()
  }
}

export function tulip(ctx: Ctx, p: Paint, variant?: string) {
  const { r, color } = p
  const goblet = variant === "goblet"
  const w = r * (goblet ? 0.36 : 0.46)
  stub(ctx, r * 1.1, r * 0.6, r * 0.09)
  // Two petals behind, a little darker, then the one in front.
  for (const [cx, tilt, shade] of [
    [-w * 0.42, 0.16, 0.16],
    [w * 0.42, -0.16, 0.1],
  ] as const) {
    ctx.save()
    upFrom(ctx, cx * 0.4, r * 0.7, tilt)
    const tone = darken(color, shade)
    paintPetal(ctx, cup(ctx, r * 1.58, w * 0.8), r * 1.58, w * 0.8, tone, { base: 0.4, veins: 2, crease: true })
    ctx.restore()
  }
  ctx.save()
  upFrom(ctx, 0, r * 0.75)
  paintPetal(ctx, cup(ctx, r * 1.52, w * 0.86, 0.22), r * 1.52, w * 0.86, color, {
    base: 0.45,
    veins: 3,
    crease: true,
    tip: lighten(color, 0.22),
  })
  ctx.restore()
  // Gloss down the front petal.
  const g = ctx.createLinearGradient(-w * 0.5, 0, w * 0.1, 0)
  g.addColorStop(0, alpha("#ffffff", 0))
  g.addColorStop(0.6, alpha("#ffffff", 0.28))
  g.addColorStop(1, alpha("#ffffff", 0))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(-w * 0.25, -r * 0.05, w * 0.18, r * 0.5, 0.05, 0, TAU)
  ctx.fill()
  if (goblet) {
    // Crocus: the orange stigma peeks over the rim.
    ctx.lineCap = "round"
    ctx.strokeStyle = "#f08a1c"
    ctx.lineWidth = Math.max(1, r * 0.06)
    ctx.beginPath()
    ctx.moveTo(0, -r * 0.5)
    ctx.lineTo(r * 0.04, -r * 0.95)
    ctx.stroke()
  }
}

export function calla(ctx: Ctx, p: Paint) {
  const { r, color } = p
  stub(ctx, r * 1.1, r * 0.7, r * 0.09)
  ctx.save()
  upFrom(ctx, 0, r * 0.75)
  // Points given upright (x across, y up the flower) for readability.
  const v = (x: number, y: number): [number, number] => [r * (0.75 - y), r * x]
  const trace = () => {
    ctx.beginPath()
    ctx.moveTo(...v(-0.1, 0.75))
    ctx.bezierCurveTo(...v(-0.2, 0.2), ...v(-0.62, -0.2), ...v(-0.5, -0.6))
    ctx.bezierCurveTo(...v(-0.2, -0.8), ...v(0.15, -0.85), ...v(0.25, -1.08))
    ctx.bezierCurveTo(...v(0.45, -0.75), ...v(0.5, -0.3), ...v(0.3, 0))
    ctx.bezierCurveTo(...v(0.18, 0.3), ...v(0.12, 0.55), ...v(0.1, 0.75))
    ctx.closePath()
  }
  paintPetal(ctx, trace, r * 1.8, r * 0.5, color, { base: 0.35, veins: 4, tip: lighten(color, 0.3) })
  // The open throat and its yellow spadix.
  const throat = ctx.createRadialGradient(...v(-0.12, -0.55), 0, ...v(-0.12, -0.55), r * 0.32)
  throat.addColorStop(0, darken(color, 0.4))
  throat.addColorStop(1, darken(color, 0.12))
  ctx.fillStyle = throat
  ctx.beginPath()
  ctx.ellipse(...v(-0.12, -0.55), r * 0.14, r * 0.32, -0.35, 0, TAU)
  ctx.fill()
  ctx.lineCap = "round"
  ctx.strokeStyle = "#e9b521"
  ctx.lineWidth = Math.max(1, r * 0.1)
  ctx.beginPath()
  ctx.moveTo(...v(-0.1, -0.33))
  ctx.lineTo(...v(-0.14, -0.7))
  ctx.stroke()
  ctx.strokeStyle = alpha("#fff3b0", 0.7)
  ctx.lineWidth = Math.max(0.6, r * 0.03)
  ctx.beginPath()
  ctx.moveTo(...v(-0.12, -0.38))
  ctx.lineTo(...v(-0.155, -0.66))
  ctx.stroke()
  ctx.restore()
}

/** A bell from its top along +x, opening into points at the mouth. */
function bellTrace(ctx: Ctx, len: number, w: number, lobes = 5) {
  return () => {
    ctx.beginPath()
    ctx.moveTo(0, -w * 0.25)
    ctx.bezierCurveTo(len * 0.25, -w * 0.75, len * 0.6, -w * 0.7, len, -w)
    for (let i = 1; i <= lobes; i++) {
      const y = -w + (2 * w * i) / lobes
      ctx.quadraticCurveTo(len * 0.86, y - w / lobes, len, y)
    }
    ctx.bezierCurveTo(len * 0.6, w * 0.7, len * 0.25, w * 0.75, 0, w * 0.25)
    ctx.closePath()
  }
}

/** Nodding bells on an arching stalk: harebell, cowslip, snowdrop, cyclamen. */
export function bell(ctx: Ctx, p: Paint, variant = "bell") {
  const { r, color } = p
  ctx.strokeStyle = STEM
  ctx.lineWidth = Math.max(1, r * 0.07)
  ctx.lineCap = "round"
  ctx.beginPath()
  ctx.moveTo(0, r)
  ctx.quadraticCurveTo(-r * 0.1, -r * 0.6, r * 0.45, -r * 0.55)
  ctx.stroke()
  ctx.save()
  ctx.translate(r * 0.45, -r * 0.55)
  if (variant === "swept") {
    // Cyclamen: petals swept straight back, up from a nodding mouth.
    ctx.rotate(-0.3)
    for (let i = 0; i < 5; i++) {
      ctx.save()
      ctx.rotate(-Math.PI / 2 + (i - 2) * 0.28)
      petal(ctx, "round", r * 0.8, r * 0.16, color, { base: 0.5, phase: i, veins: 2, crease: true })
      ctx.restore()
    }
    dot(ctx, 0, 0, r * 0.1, darken(color, 0.45))
  } else if (variant === "drop") {
    // Snowdrop: three white drops round a green-tipped cup.
    ctx.rotate(0.5)
    for (const t of [-0.45, 0.45, 0]) {
      ctx.save()
      ctx.rotate(Math.PI / 2 + t)
      petal(ctx, "wide", r * 0.75, r * 0.22, color, { base: 0.18, veins: 2 })
      ctx.restore()
    }
    dot(ctx, 0, r * 0.45, r * 0.08, "#6f9a4f")
    dot(ctx, 0, 0, r * 0.1, "#7fa65a")
  } else {
    ctx.rotate(0.45 + Math.PI / 2)
    paintPetal(ctx, bellTrace(ctx, r * 0.78, r * 0.4), r * 0.78, r * 0.4, color, { base: 0.35, veins: 3, crease: true })
    dot(ctx, 0, 0, r * 0.08, "#6f8a4a")
  }
  ctx.restore()
}

/** Freesia: a slim trumpet flaring into five lobes, its throat paler. */
export function funnel(ctx: Ctx, p: Paint) {
  const { r, color } = p
  stub(ctx, r * 1.1, r * 0.5, r * 0.08)
  ctx.save()
  upFrom(ctx, 0, r * 0.55)
  const tube = () => {
    ctx.beginPath()
    ctx.moveTo(0, -r * 0.1)
    ctx.quadraticCurveTo(r * 0.65, -r * 0.15, r * 1.15, -r * 0.5)
    ctx.lineTo(r * 1.15, r * 0.5)
    ctx.quadraticCurveTo(r * 0.65, r * 0.15, 0, r * 0.1)
    ctx.closePath()
  }
  paintPetal(ctx, tube, r * 1.15, r * 0.4, color, { base: 0.35, veins: 3 })
  ctx.restore()
  // The lobes at the mouth, back ones first.
  for (const [x, y, a, s] of [
    [-0.36, -0.72, -0.7, 0.95],
    [0.36, -0.72, 0.7, 0.95],
    [-0.2, -0.62, -0.3, 1],
    [0.2, -0.62, 0.3, 1],
    [0, -0.58, 0, 1.05],
  ] as const) {
    ctx.save()
    ctx.translate(r * x * 0.3, r * (y + 0.12))
    ctx.rotate(-Math.PI / 2 + a)
    petal(ctx, "round", r * 0.42 * s, r * 0.2 * s, lighten(color, s > 1 ? 0.08 : 0), { base: 0.3, veins: 2 })
    ctx.restore()
  }
  dot(ctx, 0, -r * 0.5, r * 0.1, alpha(lighten(color, 0.6), 0.9))
}

export function thistle(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  stub(ctx, r * 1.1, r * 0.6, r * 0.09)
  // Spiny green bulb, scaled like a pine cone.
  const g = ctx.createRadialGradient(-r * 0.12, r * 0.1, 0, 0, r * 0.25, r * 0.45)
  g.addColorStop(0, "#9fb588")
  g.addColorStop(1, "#4f6a40")
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(0, r * 0.25, r * 0.38, r * 0.42, 0, 0, TAU)
  ctx.fill()
  for (let row = 0; row < 4; row++) {
    for (let i = -2; i <= 2; i++) {
      const x = (i + (row % 2) * 0.5) * r * 0.15
      const y = r * (0.55 - row * 0.14)
      if (Math.abs(x) > r * 0.34) continue
      ctx.fillStyle = alpha("#c9d6b0", 0.5)
      ctx.beginPath()
      ctx.moveTo(x - r * 0.06, y)
      ctx.lineTo(x, y - r * 0.12)
      ctx.lineTo(x + r * 0.06, y)
      ctx.closePath()
      ctx.fill()
    }
  }
  // The brush of florets, dark at the base and bright at the tips.
  ctx.lineCap = "round"
  for (let i = 0; i < 70; i++) {
    const a = -Math.PI / 2 + (random() - 0.5) * 1.7
    const l = r * (0.5 + random() * 0.45)
    const x0 = (random() - 0.5) * r * 0.4
    const s = ctx.createLinearGradient(x0, 0, Math.cos(a) * l, Math.sin(a) * l)
    s.addColorStop(0, darken(color, 0.35))
    s.addColorStop(1, random() > 0.3 ? lighten(color, 0.1) : lighten(color, 0.35))
    ctx.strokeStyle = s
    ctx.lineWidth = Math.max(0.6, r * 0.03)
    ctx.beginPath()
    ctx.moveTo(x0, -r * 0.02)
    ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l - r * 0.05)
    ctx.stroke()
  }
}

export function bird(ctx: Ctx, p: Paint) {
  const { r, color } = p
  stub(ctx, r * 1.1, r * 0.25, r * 0.1)
  // The beak-like spathe, crosswise to the stem.
  ctx.beginPath()
  ctx.moveTo(-r * 0.15, r * 0.3)
  ctx.quadraticCurveTo(r * 0.3, r * 0.3, r * 1.05, r * 0.05)
  ctx.quadraticCurveTo(r * 0.3, r * 0.08, -r * 0.2, r * 0.12)
  ctx.closePath()
  const g = ctx.createLinearGradient(0, r * 0.05, 0, r * 0.3)
  g.addColorStop(0, "#6f9a68")
  g.addColorStop(0.6, "#4f7a52")
  g.addColorStop(1, "#7a3f5a")
  ctx.fillStyle = g
  ctx.fill()
  ctx.strokeStyle = alpha("#d8e6c0", 0.5)
  ctx.lineWidth = Math.max(0.6, r * 0.015)
  ctx.beginPath()
  ctx.moveTo(-r * 0.1, r * 0.14)
  ctx.quadraticCurveTo(r * 0.3, r * 0.1, r * 1.0, r * 0.06)
  ctx.stroke()
  // Orange crest and the blue tongue.
  for (const [x, a, l] of [
    [-0.3, -1.0, 0.95],
    [-0.05, -0.95, 0.9],
    [0.2, -0.85, 0.8],
  ]) {
    ctx.save()
    ctx.translate(r * x, r * 0.12)
    ctx.rotate(a * 1.6)
    petal(ctx, "point", r * l, r * 0.12, color, { base: 0.3, veins: 0, crease: true, tip: lighten(color, 0.3) })
    ctx.restore()
  }
  ctx.save()
  ctx.translate(r * 0.05, r * 0.12)
  ctx.rotate(-1.15)
  petal(ctx, "point", r * 0.8, r * 0.07, "#3a5bbf", { base: 0.3, veins: 0, crease: true })
  ctx.restore()
}
