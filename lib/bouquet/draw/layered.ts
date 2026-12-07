import { alpha, darken, edgeOf, lighten } from "./color"
import type { Paint } from "./bloom"
import { TAU, dot, petal, ring, shift, type Ctx } from "./kit"

/**
 * Face-up flowers built from many petals or many florets: roses and their
 * kin, pompons, pinwheels, protea, and the round clusters (hydrangea,
 * geranium, yarrow, Queen Anne's lace...).
 */

/**
 * A rose from above: broad guard petals with rolled-back rims, then rings
 * of cupped petals tightening into a spiral. Each cupped petal is dark
 * where it curves down into the flower and bright along its rolled lip;
 * that dark-to-bright step, ring after ring, is what reads as a rose.
 */
export function rose(ctx: Ctx, p: Paint, variant?: string) {
  const { r, color, random } = p
  const open = variant === "open"
  const spin = random() * TAU

  // Guard petals.
  ring(ctx, 5, r, r * 0.62, color, spin, random, { shape: open ? "ruffle" : "wide", base: 0.2, veins: 4, jitter: 0.25 })

  const layers = open
    ? [
        { n: 5, rr: 0.74, depth: 0.45 },
        { n: 4, rr: 0.54, depth: 0.42 },
        { n: 3, rr: 0.36, depth: 0.4 },
      ]
    : [
        { n: 5, rr: 0.8, depth: 0.5 },
        { n: 5, rr: 0.66, depth: 0.48 },
        { n: 4, rr: 0.52, depth: 0.45 },
        { n: 4, rr: 0.4, depth: 0.42 },
        { n: 3, rr: 0.29, depth: 0.4 },
      ]
  layers.forEach((layer, k) => {
    const turn = spin + k * 1.3 + random() * 0.4
    const tone = darken(color, 0.03 * k)
    for (let i = 0; i < layer.n; i++) {
      const span = (TAU / layer.n) * (1.3 + random() * 0.35)
      const a0 = turn + (i / layer.n) * TAU + (random() - 0.5) * 0.3
      // Petals sit a little off-centre, so the rings don't line up.
      const mid = a0 + span / 2
      const off = r * layer.rr * 0.07 * random()
      ctx.save()
      ctx.translate(Math.cos(mid) * off, Math.sin(mid) * off)
      cupped(ctx, r * layer.rr * (0.93 + random() * 0.14), a0, a0 + span, layer.depth, tone, r, open)
      ctx.restore()
    }
  })

  // The bud at the heart: a tight spiral of petal lips.
  const heart = r * (open ? 0.24 : 0.2)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, heart)
  g.addColorStop(0, darken(color, 0.55))
  g.addColorStop(1, darken(color, 0.25))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, heart, 0, TAU)
  ctx.fill()
  ctx.lineCap = "round"
  for (let k = 0; k < 4; k++) {
    const rr = heart * (0.95 - k * 0.22)
    const a = spin + k * 2.1
    ctx.strokeStyle = lighten(color, 0.12 - k * 0.04)
    ctx.lineWidth = Math.max(0.8, r * 0.035)
    ctx.beginPath()
    ctx.arc(-rr * 0.12, 0, rr, a, a + 3.6)
    ctx.stroke()
    ctx.strokeStyle = alpha(darken(color, 0.6), 0.6)
    ctx.lineWidth = Math.max(0.5, r * 0.012)
    ctx.beginPath()
    ctx.arc(-rr * 0.12, 0, rr * 0.86, a + 0.3, a + 3.3)
    ctx.stroke()
  }
}

/** One cupped petal: a band from radius r*depth out to its lip at r, between angles a0 and a1. */
function cupped(ctx: Ctx, radius: number, a0: number, a1: number, depth: number, color: string, size: number, frill: boolean) {
  const steps = 18
  const lip: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = a0 + (a1 - a0) * t
    // The lip bows out in the middle and tucks in at both ends.
    const rr = radius * (0.7 + 0.32 * Math.pow(Math.sin(Math.PI * t), 0.7) + (frill ? 0.03 * Math.sin(t * 19) : 0))
    lip.push([Math.cos(a) * rr, Math.sin(a) * rr])
  }
  const trace = () => {
    ctx.beginPath()
    for (const [x, y] of lip) ctx.lineTo(x, y)
    for (let i = steps; i >= 0; i--) {
      const t = i / steps
      const a = a0 + (a1 - a0) * t
      const rr = radius * depth * (1 - 0.25 * Math.sin(Math.PI * t))
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
    }
    ctx.closePath()
  }
  const m = ctx.getTransform()
  const k = Math.hypot(m.a, m.b)
  ctx.save()
  trace()
  ctx.shadowColor = "rgba(40, 15, 10, 0.35)"
  ctx.shadowBlur = Math.min(radius * 0.18 * k, 24)
  ctx.shadowOffsetX = radius * 0.03 * k
  ctx.shadowOffsetY = radius * 0.05 * k
  const g = ctx.createRadialGradient(0, 0, radius * depth * 0.8, 0, 0, radius * 1.05)
  g.addColorStop(0, darken(color, 0.5))
  g.addColorStop(0.45, darken(color, 0.12))
  g.addColorStop(0.85, color)
  g.addColorStop(1, lighten(color, 0.22))
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()
  // The rolled lip catches the light.
  ctx.lineCap = "round"
  ctx.strokeStyle = alpha(lighten(color, 0.4), 0.75)
  ctx.lineWidth = Math.max(0.8, size * 0.028)
  ctx.beginPath()
  for (const [x, y] of lip.slice(4, -4)) ctx.lineTo(x * 0.985, y * 0.985)
  ctx.stroke()
  ctx.strokeStyle = alpha(edgeOf(color), 0.45)
  ctx.lineWidth = Math.max(0.5, size * 0.01)
  ctx.beginPath()
  for (const [x, y] of lip) ctx.lineTo(x, y)
  ctx.stroke()
}

/** Scalloped disc: one tight ring of a ranunculus. */
function scallop(ctx: Ctx, radius: number, lobes: number, depth: number, turn: number) {
  ctx.beginPath()
  for (let i = 0; i <= lobes * 6; i++) {
    const a = (i / (lobes * 6)) * TAU + turn
    const rr = radius * (1 - depth + depth * Math.abs(Math.sin((a - turn) * lobes * 0.5)))
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  ctx.closePath()
}

/** Ranunculus: dozens of thin layers, packed tight round a green eye. */
export function ranunculus(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  const m = ctx.getTransform()
  const k2 = Math.hypot(m.a, m.b)
  for (let k = 0; k < 9; k++) {
    const radius = r * (1 - k * 0.1)
    const turn = random() * TAU
    ctx.save()
    scallop(ctx, radius, 10 - Math.floor(k / 2), 0.09, turn)
    ctx.shadowColor = "rgba(40, 20, 10, 0.28)"
    ctx.shadowBlur = Math.min(r * 0.08 * k2, 16)
    ctx.shadowOffsetY = r * 0.025 * k2
    const g = ctx.createRadialGradient(-radius * 0.15, -radius * 0.2, radius * 0.5, 0, 0, radius)
    g.addColorStop(0, darken(color, 0.1 + k * 0.025))
    g.addColorStop(0.8, color)
    g.addColorStop(1, lighten(color, 0.2))
    ctx.fillStyle = g
    ctx.fill()
    ctx.restore()
    scallop(ctx, radius, 10 - Math.floor(k / 2), 0.09, turn)
    ctx.strokeStyle = alpha(lighten(color, 0.4), 0.55)
    ctx.lineWidth = Math.max(0.6, r * 0.018)
    ctx.stroke()
  }
  const eye = r * 0.1
  const g = ctx.createRadialGradient(-eye * 0.3, -eye * 0.3, 0, 0, 0, eye)
  g.addColorStop(0, "#c8d98a")
  g.addColorStop(1, "#6f8a3a")
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, eye, 0, TAU)
  ctx.fill()
}

/**
 * Peony: a loose bowl of big ruffled guard petals holding a froth of
 * crumpled petals, paler toward the middle.
 */
export function peony(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  ring(ctx, 6, r, r * 0.6, darken(color, 0.06), random() * TAU, random, { shape: "ruffle", base: 0.25, veins: 5, jitter: 0.3 })
  ring(ctx, 7, r * 0.82, r * 0.5, color, random() * TAU, random, { shape: "ruffle", base: 0.25, veins: 4, jitter: 0.3 })
  // The froth: many small crumpled petals at every angle, lighter inward.
  const n = 34
  for (let i = 0; i < n; i++) {
    const t = i / n
    const d = r * 0.55 * (1 - t) * (0.7 + random() * 0.3)
    const a = i * 2.39996 + random() * 0.5
    ctx.save()
    ctx.translate(Math.cos(a) * d * 0.5, Math.sin(a) * d * 0.5)
    ctx.rotate(a + (random() - 0.5) * 1.4)
    const len = r * (0.42 - t * 0.2)
    petal(ctx, "ruffle", len, len * 0.62, lighten(color, t * 0.35), { phase: random() * 6, base: 0.3, veins: 0, relief: 1.3 })
    ctx.restore()
  }
}

export function carnation(ctx: Ctx, p: Paint) {
  const { r, color, random } = p
  for (let k = 0; k < 5; k++) {
    ring(ctx, 10 - k, r * (1 - k * 0.17), r * (0.32 - k * 0.03), k % 2 ? lighten(color, 0.05) : color, random() * TAU, random, {
      shape: "fringe",
      base: 0.15,
      jitter: 0.5,
    })
  }
}

export function pompon(ctx: Ctx, p: Paint, variant?: string) {
  const { r, color, random } = p
  const dahlia = variant === "dahlia"
  const mum = variant === "mum"
  const rings = dahlia ? 6 : 7
  for (let k = 0; k < rings; k++) {
    const len = r * (1 - k * (0.85 / rings))
    const n = Math.max(6, (dahlia ? 16 : mum ? 22 : 14) - k * 2)
    const w = r * (dahlia ? 0.16 : mum ? 0.075 : 0.2) * (1 - k * 0.06)
    const tone = darken(color, k * 0.04)
    const offset = dahlia ? (k * Math.PI) / n : random() * TAU
    for (let i = 0; i < n; i++) {
      ctx.save()
      ctx.rotate(offset + (i / n) * TAU + (dahlia ? 0 : (random() - 0.5) * 0.2))
      const shape = dahlia ? "point" : mum ? "strap" : "ruffle"
      const l = len * (0.94 + random() * 0.1)
      petal(ctx, shape, l, w, shift(tone, (random() - 0.5) * 0.08), {
        phase: random() * 6,
        base: 0.35,
        veins: 0,
        // Each dahlia petal is rolled into a quill.
        crease: dahlia || mum,
        rim: mum ? 0.5 : 1,
      })
      ctx.restore()
    }
  }
  dot(ctx, 0, 0, r * 0.1, darken(color, mum ? 0.2 : 0.35))
}

/** Plumeria and gardenia: petals overlapping in a spiral. */
export function pinwheel(ctx: Ctx, p: Paint, variant?: string) {
  const { r, color, random } = p
  const layers = variant === "double" ? [{ n: 6, len: 1 }, { n: 5, len: 0.7 }, { n: 4, len: 0.42 }] : [{ n: 5, len: 1 }]
  const spin = random() * TAU
  for (const layer of layers) {
    for (let i = 0; i < layer.n; i++) {
      ctx.save()
      ctx.rotate(spin + (i / layer.n) * TAU)
      ctx.translate(0, -r * 0.12 * layer.len)
      ctx.rotate(0.35)
      const len = r * layer.len
      petal(ctx, "wide", len, len * 0.45, color, { base: 0.14, veins: 4 })
      ctx.restore()
    }
  }
  if (variant !== "double") {
    // Plumeria's golden throat.
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.5)
    g.addColorStop(0, alpha("#f6c443", 0.95))
    g.addColorStop(1, alpha("#f6c443", 0))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.5, 0, TAU)
    ctx.fill()
  }
}

export function protea(ctx: Ctx, p: Paint, variant?: string) {
  const { r, color, random } = p
  if (variant === "torch") {
    for (let k = 0; k < 5; k++) {
      ring(ctx, 10 - k, r * (1 - k * 0.18), r * (0.24 - k * 0.02), darken(color, k * 0.05), (k * Math.PI) / 9, random, {
        shape: "point",
        base: 0.1,
        tip: lighten(color, 0.45),
      })
    }
    dot(ctx, 0, 0, r * 0.12, darken(color, 0.4))
    return
  }
  ring(ctx, 14, r, r * 0.2, color, 0, random, { shape: "point", base: 0.25 })
  ring(ctx, 12, r * 0.82, r * 0.18, lighten(color, 0.08), Math.PI / 12, random, { shape: "point", base: 0.2 })
  // The fuzzy dome of florets in the middle.
  const dome = r * 0.5
  const g = ctx.createRadialGradient(-dome * 0.2, -dome * 0.2, 0, 0, 0, dome)
  g.addColorStop(0, "#f7efe4")
  g.addColorStop(1, "#d9c7b4")
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, dome, 0, TAU)
  ctx.fill()
  ctx.lineCap = "round"
  for (let i = 0; i < 90; i++) {
    const a = random() * TAU
    const d = dome * Math.sqrt(random()) * 0.95
    ctx.strokeStyle = alpha(i % 4 ? "#fbf6ee" : darken(color, 0.1), 0.8)
    ctx.lineWidth = Math.max(0.5, r * 0.012)
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d)
    ctx.lineTo(Math.cos(a) * (d + dome * 0.12), Math.sin(a) * (d + dome * 0.12))
    ctx.stroke()
  }
  dot(ctx, 0, 0, r * 0.08, darken(color, 0.45))
}
