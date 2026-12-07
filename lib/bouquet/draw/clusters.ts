import { alpha, darken, lighten } from "./color"
import type { Paint } from "./bloom"
import { TAU, dot, floret, petal, petalFill, petalPath, type Ctx } from "./kit"

/**
 * Heads made of many small florets: hydrangea, geranium, clover,
 * statice, yarrow, Queen Anne's lace and agapanthus.
 */

/** Round and flat clusters of small florets. */
export function umbel(ctx: Ctx, p: Paint, variant = "hydrangea") {
  const { r, color, random } = p
  if (variant === "flat") {
    // Yarrow: a flat-topped head of tight little clusters.
    for (let i = 0; i < 10; i++) {
      const d = i ? r * 0.58 * Math.sqrt(i / 9) + r * 0.12 : 0
      const a = i * 2.39996
      const x = Math.cos(a) * d
      const y = Math.sin(a) * d
      dot(ctx, x, y, r * 0.26, darken(color, 0.12))
      for (let k = 0; k < 9; k++) {
        const b = k * 2.39996
        const e = r * 0.2 * Math.sqrt((k + 0.5) / 9)
        dot(ctx, x + Math.cos(b) * e, y + Math.sin(b) * e, r * 0.055, k % 4 ? lighten(color, 0.08) : darken(color, 0.2))
      }
    }
    return
  }
  if (variant === "lace" || variant === "trumpet") {
    // Rays from the middle, each ending in a cluster or a trumpet.
    const n = variant === "lace" ? 13 : 28
    ctx.lineCap = "round"
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + random() * 0.2
      const d = r * (variant === "lace" ? 0.25 + 0.55 * Math.sqrt((i % 5) / 5 + 0.2) : 0.75 + random() * 0.2)
      const x = Math.cos(a) * d
      const y = Math.sin(a) * d
      ctx.strokeStyle = alpha("#7c9a62", 0.8)
      ctx.lineWidth = Math.max(0.5, r * 0.012)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(x, y)
      ctx.stroke()
      if (variant === "lace") {
        for (let k = 0; k < 9; k++) {
          const b = (k / 9) * TAU
          dot(ctx, x + Math.cos(b) * r * 0.1, y + Math.sin(b) * r * 0.1, r * 0.035, k % 3 ? color : darken(color, 0.08))
        }
        dot(ctx, x, y, r * 0.04, color)
      } else {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(a)
        petalPath(ctx, "wide", r * 0.2, r * 0.07, 0)
        ctx.fillStyle = petalFill(ctx, r * 0.2, color, 0.3)
        ctx.fill()
        ctx.restore()
      }
    }
    if (variant === "lace") dot(ctx, 0, 0, r * 0.04, "#6b1f2a")
    return
  }

  // A dome of florets: hydrangea (4 petals), geranium (5), clover (tubes),
  // statice (papery tufts).
  if (variant === "tube") {
    // Clover's trefoil leaf behind the head, each leaflet with its pale chevron.
    for (let i = 0; i < 3; i++) {
      ctx.save()
      ctx.rotate(Math.PI * 0.25 + (i - 1) * 0.95)
      petal(ctx, "round", r * 1.35, r * 0.42, "#4f7a3f", {
        start: r * 0.35,
        base: 0.2,
        veins: 3,
        inside: () => {
          ctx.strokeStyle = alpha("#e8f0d8", 0.55)
          ctx.lineWidth = r * 0.06
          ctx.beginPath()
          ctx.moveTo(r * 0.75, -r * 0.25)
          ctx.lineTo(r * 0.95, 0)
          ctx.lineTo(r * 0.75, r * 0.25)
          ctx.stroke()
        },
      })
      ctx.restore()
    }
  }
  if (variant === "tube") return puffball(ctx, p)
  if (variant === "paper") return papery(ctx, p)

  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r)
  g.addColorStop(0, lighten(color, 0.1))
  g.addColorStop(1, darken(color, 0.45))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.86, 0, TAU)
  ctx.fill()
  const count = variant === "hydrangea" ? 46 : 34
  // Outermost first, so the top of the dome sits over its sides.
  for (let i = count - 1; i >= 0; i--) {
    const d = r * 0.88 * Math.sqrt((i + 0.5) / count)
    const a = i * 2.39996
    const tone = darken(lighten(color, 0.1 + random() * 0.12), (d / r) * 0.18)
    // Big florets over a dome, shading toward its edge.
    const fr = r * (variant === "five" ? 0.2 : 0.21) * (1 - (d / r) * 0.3)
    floret(ctx, Math.cos(a) * d, Math.sin(a) * d, fr, tone, variant === "five" ? 5 : 4, random() * TAU, darken(color, 0.4))
  }
}

/** Clover: a puffball of slim florets, deep at the base and pale at the tips. */
function puffball(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.7)
  g.addColorStop(0, darken(color, 0.1))
  g.addColorStop(1, darken(color, 0.45))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.7, 0, TAU)
  ctx.fill()
  for (const [n, len] of [
    [22, 1],
    [18, 0.8],
    [14, 0.6],
    [9, 0.4],
  ]) {
    const spin = random() * TAU
    for (let i = 0; i < n; i++) {
      ctx.save()
      ctx.rotate(spin + (i / n) * TAU + (random() - 0.5) * 0.2)
      petal(ctx, "strap", r * len, r * 0.07, color, { start: r * len * 0.3, base: 0.45, veins: 0, rim: 0.4, tip: lighten(color, 0.55), drop: i % 3 === 0 })
      ctx.restore()
    }
  }
}

/** Statice: papery little cups in a loose spray, each with a white floret. */
function papery(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  const cups: [number, number, number][] = []
  for (let i = 0; i < 30; i++) {
    const a = i * 2.39996 + random() * 0.4
    const d = r * 0.85 * Math.sqrt((i + 0.5) / 30) * (0.85 + random() * 0.3)
    cups.push([Math.cos(a) * d, Math.sin(a) * d * 0.9, r * (0.15 + random() * 0.05)])
  }
  for (const [x, y, s] of cups.reverse()) {
    ctx.beginPath()
    for (let k = 0; k <= 30; k++) {
      const a = (k / 30) * TAU
      const rr = s * (0.85 + 0.15 * Math.abs(Math.sin(a * 2.5)))
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
    }
    ctx.closePath()
    const g = ctx.createRadialGradient(x - s * 0.3, y - s * 0.3, 0, x, y, s)
    g.addColorStop(0, lighten(color, 0.3))
    g.addColorStop(0.7, color)
    g.addColorStop(1, darken(color, 0.3))
    ctx.fillStyle = g
    ctx.fill()
    ctx.strokeStyle = alpha(darken(color, 0.4), 0.35)
    ctx.lineWidth = Math.max(0.4, s * 0.06)
    ctx.stroke()
    // Papery folds, and the tiny white flower inside.
    ctx.strokeStyle = alpha(lighten(color, 0.5), 0.5)
    ctx.beginPath()
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8)
    }
    ctx.stroke()
    dot(ctx, x, y, s * 0.28, "#fbfaf3")
    dot(ctx, x, y, s * 0.1, "#e8d9a0")
  }
}
