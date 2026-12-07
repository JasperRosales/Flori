import { alpha, darken, lighten } from "./color"
import type { Paint } from "./bloom"
import { TAU, dot, petal, ring, stamens, type Ctx } from "./kit"
import { paintPetal } from "./petal"

/**
 * Face-up flowers with a silhouette of their own: lily, orchid, iris,
 * sea holly, sweet pea and anthurium. The side-on ones are in side.ts.
 */

export function lily(ctx: Ctx, p: Paint, variant?: string) {
  const { r, color, random } = p
  const stargazer = variant === "stargazer"
  const face = stargazer ? lighten(color, 0.65) : color
  // Sepals behind, petals in front, each with a groove down the middle.
  for (const back of [true, false]) {
    for (let i = back ? 0 : 1; i < 6; i += 2) {
      ctx.save()
      ctx.rotate((i / 6) * TAU + (back ? 0 : 0.06) + (random() - 0.5) * 0.1)
      const len = r * (back ? 1 : 0.94)
      const w = r * (back ? 0.22 : 0.28)
      petal(ctx, "point", len, w, face, {
        base: 0.2,
        veins: 2,
        crease: true,
        tip: lighten(face, 0.3),
        inside: () => {
          if (stargazer) {
            // The deep pink heart, freckled, fading out toward a white edge.
            const g = ctx.createLinearGradient(0, 0, len, 0)
            g.addColorStop(0, alpha(color, 0.95))
            g.addColorStop(0.7, alpha(color, 0.7))
            g.addColorStop(1, alpha(color, 0))
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.ellipse(len * 0.42, 0, len * 0.45, w * 0.55, 0, 0, TAU)
            ctx.fill()
            for (let k = 0; k < 11; k++) dot(ctx, len * (0.12 + random() * 0.45), (random() - 0.5) * w * 0.7, r * 0.022, darken(color, 0.5))
          } else {
            // Raised nubs near the throat.
            for (let k = 0; k < 6; k++) dot(ctx, len * (0.12 + random() * 0.2), (random() - 0.5) * w * 0.4, r * 0.015, alpha(darken(color, 0.3), 0.6))
          }
        },
      })
      ctx.restore()
    }
  }
  const throat = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.28)
  throat.addColorStop(0, alpha("#a9c27a", 0.9))
  throat.addColorStop(1, alpha("#a9c27a", 0))
  ctx.fillStyle = throat
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.28, 0, TAU)
  ctx.fill()
  stamens(ctx, 6, r * 0.62, "#e9eedb", stargazer ? "#8a3a1c" : "#c26a1d", random, 1.1)
  ctx.strokeStyle = "#a9c27a"
  ctx.lineWidth = Math.max(1, r * 0.035)
  const a = random() * TAU
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75)
  ctx.stroke()
  dot(ctx, Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r * 0.05, "#c9d99a")
}

export function orchid(ctx: Ctx, p: Paint) {
  const { r, color } = p
  // Three narrow sepals, two broad petals, and the lip.
  for (const a of [-Math.PI / 2, Math.PI / 2 + 0.75, Math.PI / 2 - 0.75]) {
    ctx.save()
    ctx.rotate(a)
    petal(ctx, "round", r * 0.92, r * 0.22, color, { base: 0.18, veins: 2, crease: true })
    ctx.restore()
  }
  for (const a of [Math.PI + 0.12, -0.12]) {
    ctx.save()
    ctx.rotate(a)
    petal(ctx, "wide", r * 0.85, r * 0.42, lighten(color, 0.05), { base: 0.15, veins: 5 })
    ctx.restore()
  }
  ctx.save()
  ctx.rotate(Math.PI / 2)
  petal(ctx, "notch", r * 0.55, r * 0.22, darken(color, 0.3), {
    start: r * 0.05,
    base: 0.3,
    veins: 0,
    inside: () => {
      // Fine dark streaks on the lip.
      ctx.strokeStyle = alpha(darken(color, 0.6), 0.5)
      ctx.lineWidth = Math.max(0.5, r * 0.01)
      ctx.beginPath()
      for (const s of [-0.5, -0.2, 0.2, 0.5]) {
        ctx.moveTo(r * 0.08, s * r * 0.06)
        ctx.lineTo(r * 0.4, s * r * 0.2)
      }
      ctx.stroke()
    },
  })
  ctx.restore()
  // The column, with its yellow callus.
  const g = ctx.createRadialGradient(-r * 0.02, -r * 0.04, 0, 0, 0, r * 0.12)
  g.addColorStop(0, "#ffffff")
  g.addColorStop(1, lighten(color, 0.5))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(0, -r * 0.02, r * 0.08, r * 0.11, 0, 0, TAU)
  ctx.fill()
  dot(ctx, 0, r * 0.14, r * 0.07, "#f2c230")
}

export function iris(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  // Standards first: narrower, upright, a little paler.
  ring(ctx, 3, r * 0.68, r * 0.24, lighten(color, 0.1), Math.PI / 6, random, { shape: "round", base: 0.15, veins: 3, crease: true })
  for (let i = 0; i < 3; i++) {
    ctx.save()
    ctx.rotate(Math.PI / 2 + (i / 3) * TAU)
    petal(ctx, "wide", r, r * 0.48, color, {
      base: 0.3,
      veins: 4,
      inside: () => {
        // White veining at the base and the yellow beard.
        ctx.strokeStyle = alpha("#ffffff", 0.6)
        ctx.lineWidth = Math.max(0.5, r * 0.012)
        ctx.beginPath()
        for (let k = -3; k <= 3; k++) {
          ctx.moveTo(r * 0.05, 0)
          ctx.lineTo(r * 0.45, k * r * 0.05)
        }
        ctx.stroke()
        for (let k = 0; k < 10; k++) dot(ctx, r * (0.12 + k * 0.04), (random() - 0.5) * r * 0.05, r * 0.025, "#f2c230")
      },
    })
    ctx.restore()
  }
  ring(ctx, 3, r * 0.4, r * 0.1, lighten(color, 0.3), Math.PI / 2, random, { shape: "round", base: 0.1, veins: 0, crease: true })
}

export function seaholly(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  const ruff = lighten(color, 0.15)
  for (let i = 0; i < 9; i++) {
    ctx.save()
    ctx.rotate((i / 9) * TAU + random() * 0.1)
    petal(ctx, "point", r, r * 0.11, ruff, { base: 0.3, veins: 0, crease: true, rim: 0.5 })
    // Spines along each bract.
    ctx.strokeStyle = ruff
    ctx.lineWidth = Math.max(0.5, r * 0.015)
    ctx.beginPath()
    for (let k = 1; k < 5; k++) {
      for (const s of [-1, 1]) {
        ctx.moveTo(r * k * 0.18, s * r * 0.05)
        ctx.lineTo(r * (k * 0.18 + 0.06), s * r * 0.16)
      }
    }
    ctx.stroke()
    ctx.restore()
  }
  const g = ctx.createRadialGradient(-r * 0.1, -r * 0.1, 0, 0, 0, r * 0.32)
  g.addColorStop(0, lighten(color, 0.2))
  g.addColorStop(1, darken(color, 0.3))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 0.3, r * 0.36, 0, 0, TAU)
  ctx.fill()
  for (let i = 0; i < 30; i++) {
    const d = r * 0.28 * Math.sqrt((i + 0.5) / 30)
    const a = i * 2.39996
    dot(ctx, Math.cos(a) * d, Math.sin(a) * d * 1.15, r * 0.025, lighten(color, 0.4))
  }
}

/** Sweet pea: a frilled standard petal over two wings. */
export function pea(ctx: Ctx, p: Paint) {
  const { r, color } = p
  for (const s of [-1, 1]) {
    ctx.save()
    ctx.rotate(Math.PI / 2 + s * 0.75)
    petal(ctx, "ruffle", r * 0.7, r * 0.36, lighten(color, 0.08), { phase: s, base: 0.2, veins: 3 })
    ctx.restore()
  }
  ctx.save()
  ctx.rotate(-Math.PI / 2)
  ctx.translate(-r * 0.1, 0)
  const trace = () => {
    ctx.beginPath()
    for (let i = 0; i <= 40; i++) {
      const a = -Math.PI / 2 + (i / 40) * Math.PI
      const rr = r * (0.95 + 0.06 * Math.sin(i * 1.6))
      ctx.lineTo(Math.cos(a) * rr * 0.9, Math.sin(a) * rr)
    }
    ctx.closePath()
  }
  paintPetal(ctx, trace, r * 0.9, r, color, { base: 0.3, veins: 6 })
  ctx.restore()
  dot(ctx, 0, r * 0.12, r * 0.1, lighten(color, 0.5))
}

export function anthurium(ctx: Ctx, p: Paint) {
  const { r, color } = p
  // Glossy heart-shaped spathe, lobes toward the stem.
  const trace = () => {
    ctx.beginPath()
    ctx.moveTo(0, r * 0.55)
    ctx.bezierCurveTo(-r * 0.35, r * 0.95, -r * 1.05, r * 0.4, -r * 0.7, -r * 0.3)
    ctx.bezierCurveTo(-r * 0.45, -r * 0.75, -r * 0.1, -r * 0.85, 0, -r * 1.05)
    ctx.bezierCurveTo(r * 0.1, -r * 0.85, r * 0.45, -r * 0.75, r * 0.7, -r * 0.3)
    ctx.bezierCurveTo(r * 1.05, r * 0.4, r * 0.35, r * 0.95, 0, r * 0.55)
    ctx.closePath()
  }
  const m = ctx.getTransform()
  const k = Math.hypot(m.a, m.b)
  ctx.save()
  trace()
  ctx.shadowColor = "rgba(40, 15, 10, 0.3)"
  ctx.shadowBlur = Math.min(r * 0.15 * k, 24)
  ctx.shadowOffsetY = r * 0.05 * k
  const g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, 0, 0, 0, r)
  g.addColorStop(0, lighten(color, 0.3))
  g.addColorStop(0.35, color)
  g.addColorStop(1, darken(color, 0.3))
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()
  // Quilted between the veins, and a wet-look highlight.
  ctx.save()
  trace()
  ctx.clip()
  ctx.lineWidth = Math.max(0.5, r * 0.02)
  for (const s of [-0.7, -0.35, 0, 0.35, 0.7]) {
    ctx.strokeStyle = alpha(darken(color, 0.3), 0.45)
    ctx.beginPath()
    ctx.moveTo(0, r * 0.4)
    ctx.quadraticCurveTo(s * r * 0.5, -r * 0.1, s * r * 0.55, -r * 0.6)
    ctx.stroke()
    ctx.strokeStyle = alpha("#ffffff", 0.18)
    ctx.beginPath()
    ctx.moveTo(-r * 0.03, r * 0.4)
    ctx.quadraticCurveTo(s * r * 0.5 - r * 0.04, -r * 0.1, s * r * 0.55 - r * 0.04, -r * 0.6)
    ctx.stroke()
  }
  const gloss = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 0, -r * 0.35, -r * 0.35, r * 0.35)
  gloss.addColorStop(0, alpha("#ffffff", 0.45))
  gloss.addColorStop(1, alpha("#ffffff", 0))
  ctx.fillStyle = gloss
  ctx.fillRect(-r, -r, r, r)
  ctx.restore()
  // The spadix.
  ctx.lineCap = "round"
  ctx.strokeStyle = "#e6d38a"
  ctx.lineWidth = Math.max(1, r * 0.11)
  ctx.beginPath()
  ctx.moveTo(0, r * 0.35)
  ctx.quadraticCurveTo(r * 0.1, -r * 0.05, r * 0.32, -r * 0.3)
  ctx.stroke()
  ctx.strokeStyle = alpha("#fff8d8", 0.7)
  ctx.lineWidth = Math.max(0.5, r * 0.03)
  ctx.beginPath()
  ctx.moveTo(-r * 0.02, r * 0.3)
  ctx.quadraticCurveTo(r * 0.07, -r * 0.05, r * 0.28, -r * 0.3)
  ctx.stroke()
}
