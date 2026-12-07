import { alpha, darken, lighten } from "./color"
import { spikes, type SpikeForm, type SpikeLeaves } from "./forms"
import { leaf } from "./leaves"
import { TAU, dot, floret, petalFill, petalPath, type Ctx } from "./kit"

/**
 * Flower spikes, drawn from their base at (0, 0) out along +x: a stem,
 * bowed by `arch`, carrying the florets each flower has (forms.ts).
 */

export type SpikePaint = {
  slug: string
  len: number
  color: string
  green: string
  random: () => number
  /** Start the florets no lower than this, when the stem's foot is hidden. */
  from?: number
  bare?: boolean
}

/** Point on the bowed stem, t from 0 to 1, and the stem's angle there. */
function at(len: number, bend: number, t: number): [number, number, number] {
  const x = 2 * (1 - t) * t * len * 0.5 + t * t * len
  const y = 2 * (1 - t) * t * bend + t * t * bend * 0.6
  const dx = 2 * (1 - t) * len * 0.5 + 2 * t * (len - len * 0.5)
  const dy = 2 * (1 - t) * bend + 2 * t * (bend * 0.6 - bend)
  return [x, y, Math.atan2(dy, dx)]
}

function bellShape(ctx: Ctx, s: number, color: string, spots: boolean, random: () => number) {
  ctx.beginPath()
  ctx.moveTo(-s * 0.25, 0)
  ctx.bezierCurveTo(-s * 0.6, s * 0.15, -s * 0.55, s * 0.7, -s * 0.55, s)
  for (let i = 0; i <= 4; i++) ctx.lineTo(-s * 0.55 + (i / 4) * s * 1.1, s * (i % 2 ? 0.92 : 1.02))
  ctx.bezierCurveTo(s * 0.55, s * 0.7, s * 0.6, s * 0.15, s * 0.25, 0)
  ctx.closePath()
  const g = ctx.createLinearGradient(-s * 0.5, 0, s * 0.5, 0)
  g.addColorStop(0, darken(color, 0.2))
  g.addColorStop(0.45, lighten(color, 0.2))
  g.addColorStop(1, darken(color, 0.15))
  ctx.fillStyle = g
  ctx.fill()
  if (spots) {
    for (let k = 0; k < 4; k++) dot(ctx, (random() - 0.5) * s * 0.5, s * (0.55 + random() * 0.35), s * 0.06, darken(color, 0.5))
  }
}

function heart(ctx: Ctx, s: number, color: string) {
  ctx.beginPath()
  ctx.moveTo(0, s * 0.15)
  ctx.bezierCurveTo(-s * 0.7, -s * 0.35, -s * 0.55, s * 0.8, 0, s)
  ctx.bezierCurveTo(s * 0.55, s * 0.8, s * 0.7, -s * 0.35, 0, s * 0.15)
  ctx.closePath()
  const g = ctx.createLinearGradient(-s * 0.5, 0, s * 0.5, 0)
  g.addColorStop(0, darken(color, 0.15))
  g.addColorStop(0.5, lighten(color, 0.15))
  g.addColorStop(1, darken(color, 0.1))
  ctx.fillStyle = g
  ctx.fill()
  dot(ctx, 0, s * 1.05, s * 0.14, "#fbf6f2")
}

function oneFloret(ctx: Ctx, f: SpikeForm, s: number, color: string, side: number, random: () => number) {
  switch (f.floret) {
    case "bud": {
      // Lavender: a little cluster of buds in a darker calyx.
      for (const [dx, dy, k] of [
        [-0.3, -0.5, 0.8],
        [0.3, 0.5, 0.8],
        [0, 0, 1],
      ] as const) {
        const x = dx * s
        const y = side * s * 0.3 + dy * s
        const g = ctx.createRadialGradient(x - s * 0.2, y - s * 0.2, 0, x, y, s * 0.6 * k)
        g.addColorStop(0, lighten(color, 0.3))
        g.addColorStop(0.6, color)
        g.addColorStop(1, darken(color, 0.35))
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(x, y, s * 0.62 * k, s * 0.42 * k, 0.3 * side, 0, TAU)
        ctx.fill()
      }
      break
    }
    case "star":
      floret(ctx, 0, side * s * 0.4, s, color, 5, random() * TAU, f.eye ?? lighten(color, 0.5))
      break
    case "bell":
      // Each bell hangs on its own short stalk, angled back down the stem.
      ctx.save()
      ctx.rotate(side > 0 ? 0.55 : Math.PI - 0.55)
      ctx.strokeStyle = "#6f8a4a"
      ctx.lineWidth = Math.max(0.6, s * 0.08)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, s * 0.45)
      ctx.stroke()
      ctx.translate(0, s * 0.4)
      bellShape(ctx, s, color, !!f.spots, random)
      ctx.restore()
      break
    case "pea": {
      // A pea flower: the rounded banner, and the keel tucked under it.
      ctx.save()
      ctx.translate(0, side * s * 0.3)
      const g = ctx.createRadialGradient(-s * 0.15, 0, 0, 0, 0, s * 0.65)
      g.addColorStop(0, darken(color, 0.25))
      g.addColorStop(0.6, color)
      g.addColorStop(1, lighten(color, 0.2))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(0, 0, s * 0.6, s * 0.5, 0, 0, TAU)
      ctx.fill()
      ctx.strokeStyle = alpha(darken(color, 0.4), 0.35)
      ctx.lineWidth = Math.max(0.4, s * 0.05)
      ctx.stroke()
      ctx.fillStyle = lighten(color, 0.35)
      ctx.beginPath()
      ctx.ellipse(-s * 0.18, side * s * 0.12, s * 0.32, s * 0.2, 0, 0, TAU)
      ctx.fill()
      ctx.restore()
      break
    }
    case "ruffle": {
      ctx.beginPath()
      for (let i = 0; i <= 30; i++) {
        const a = (i / 30) * TAU
        const rr = s * (0.8 + 0.12 * Math.sin(a * 6 + side))
        ctx.lineTo(Math.cos(a) * rr, side * s * 0.4 + Math.sin(a) * rr)
      }
      const g = ctx.createRadialGradient(0, side * s * 0.4, 0, 0, side * s * 0.4, s)
      g.addColorStop(0, darken(color, 0.25))
      g.addColorStop(1, lighten(color, 0.12))
      ctx.fillStyle = g
      ctx.fill()
      ctx.strokeStyle = alpha(darken(color, 0.35), 0.4)
      ctx.lineWidth = Math.max(0.5, s * 0.05)
      ctx.stroke()
      break
    }
    case "heart":
      ctx.save()
      ctx.rotate(side > 0 ? 0 : Math.PI)
      heart(ctx, s, color)
      ctx.restore()
      break
    case "claw":
      ctx.save()
      ctx.rotate(side * 1.1)
      petalPath(ctx, "point", s * 2.2, s * 0.35, 0)
      ctx.fillStyle = petalFill(ctx, s * 2.2, color, 0.15, "#e9c23a")
      ctx.fill()
      ctx.restore()
      break
    case "plume":
      // A feathery tuft: a few fine strands swept toward the tip.
      ctx.lineCap = "round"
      ctx.lineWidth = Math.max(0.5, s * 0.12)
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = alpha(k ? lighten(color, 0.15 * k) : color, 0.85)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(s * 0.2, side * s * 0.5, s * (0.5 + k * 0.3), side * s * (0.6 + random() * 0.6))
        ctx.stroke()
      }
      break
    case "panicle":
      floret(ctx, 0, side * s * random() * 3, s, color, 4, random() * TAU, lighten(color, 0.4))
      break
    case "tube":
      ctx.save()
      ctx.rotate(side * 0.6)
      petalPath(ctx, "wide", s * 1.8, s * 0.3, 0)
      ctx.fillStyle = petalFill(ctx, s * 1.8, color, 0.25)
      ctx.fill()
      ctx.restore()
      break
  }
}

/** Leaves just below the florets, alternating sides; lupine's are hands of leaflets. */
function spikeLeaves(ctx: Ctx, l: SpikeLeaves, len: number, unit: number, from: number, bend: number, green: string, random: () => number) {
  const color = l.color ?? green
  for (let i = 0; i < l.n; i++) {
    const t = Math.max(0.05, from - 0.04 - i * 0.07)
    const [x, y, a] = at(len, bend, t)
    const side = i % 2 ? 1 : -1
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a + side * (l.spread ?? 0.7) + (random() - 0.5) * 0.2)
    if (l.shape === "palmate") {
      ctx.strokeStyle = darken(color, 0.15)
      ctx.lineWidth = Math.max(0.8, unit * 0.01)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(unit * 0.1, 0)
      ctx.stroke()
      ctx.translate(unit * 0.1, 0)
      for (let k = 0; k < 9; k++) {
        ctx.save()
        ctx.rotate((k / 9) * TAU)
        leaf(ctx, "lance", unit * l.l, unit * l.w, color, { veins: 0, drop: false })
        ctx.restore()
      }
    } else {
      leaf(ctx, l.shape, unit * l.l, unit * l.w, color, { veins: 4, drop: false })
    }
    ctx.restore()
  }
}

export function drawSpike(ctx: Ctx, p: SpikePaint) {
  const f = spikes[p.slug] ?? { floret: "bud", count: 24, size: 0.05, from: 0.4 }
  const { len, random } = p
  const bend = ((f.arch ?? 0.05) * len * 0.6) * (random() > 0.5 ? 1 : -1) + (random() - 0.5) * len * 0.08
  // Stem.
  ctx.strokeStyle = darken(p.green, 0.1)
  ctx.lineWidth = Math.max(1.5, len * 0.022)
  ctx.lineCap = "round"
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(len * 0.5, bend, len, bend * 0.6)
  ctx.stroke()

  // When the foot of the stem is hidden, the florets start higher; they
  // are sized by the part that shows, as if that were the whole spike.
  const natural = f.from ?? 0.3
  const from = Math.max(natural, p.from ?? 0)
  const unit = (len * (1 - from)) / (1 - natural)
  if (f.leaves && !p.bare) spikeLeaves(ctx, f.leaves, len, unit, from, bend, p.green, random)

  // Bells and hearts hang on the outside of the bow.
  const hang = bend >= 0 ? 1 : -1
  for (let i = 0; i < f.count; i++) {
    // Lavender's buds come in whorls, with bare stem between them.
    const whorl = f.floret === "bud" ? Math.floor(i / 4) + (i % 4) * 0.13 : i
    const u = (whorl + 0.5) / (f.floret === "bud" ? f.count / 4 : f.count)
    const t = from + u * (1 - from)
    const [x, y, a] = at(len, bend, t)
    const taper = f.floret === "panicle" ? 1 - u * 0.6 : 1.1 - (natural + u * (1 - natural)) * 0.5
    const s = unit * f.size * taper
    const side = f.oneSided ? hang : i % 2 ? 1 : -1
    const tone = random() > 0.5 ? p.color : random() > 0.5 ? lighten(p.color, 0.1) : darken(p.color, 0.08)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    oneFloret(ctx, f, s, tone, side, random)
    ctx.restore()
  }
}
