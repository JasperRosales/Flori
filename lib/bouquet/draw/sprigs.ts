import { alpha, darken, lighten, mix } from "./color"
import { floret, petal, stamens, type Ctx } from "./kit"
import { leaf, type LeafLook, type LeafShape } from "./leaves"
import { TAU, along, berry, heading, onStem, stem, twig, type Piece } from "./twig"

/**
 * Herbs and cut branches, each with its own leaf and the way it grows:
 * mint in toothed pairs, rosemary in needles, oak lobed with acorns,
 * pussy willow in catkins, birch white-barked, blossom on bare twigs.
 */

const BARK = "#6f5646"

type Pairs = {
  n: number
  shape: LeafShape
  /** Leaf length and width, as shares of the piece's length. */
  l: number
  w: number
  /** Angle out from the stem. */
  spread: number
  /** Leaves one at a time, side to side, instead of in pairs. */
  alternate?: boolean
  from?: number
  look?: LeafLook
  /** Every other leaf shows its underside. */
  under?: boolean
}

/** Leaves along the stem, smaller toward the tip. */
function leaves(ctx: Ctx, p: Piece, bend: number, o: Pairs) {
  const from = o.from ?? 0.15
  for (let i = 0; i < o.n; i++) {
    const t = from + (i / o.n) * (0.95 - from)
    const scale = 1 - t * 0.5
    const sides = o.alternate ? [i % 2 ? 1 : -1] : [-1, 1]
    for (const side of sides) {
      ctx.save()
      onStem(ctx, p.len, bend, t)
      ctx.rotate(side * o.spread + (p.random() - 0.5) * 0.3)
      // Leaves in pairs alternate at right angles, so every other pair is foreshortened.
      const short = !o.alternate && i % 2 ? 0.7 : 1
      const tint = mix(p.green, side > 0 ? "#2f4a2a" : "#d9e4c8", 0.08 + p.random() * 0.1)
      leaf(ctx, o.shape, p.len * o.l * scale * short, p.len * o.w * scale, tint, { ...o.look, under: o.under && (i + side) % 3 === 0 })
      ctx.restore()
    }
  }
}

/** The leafy crown at the tip of a herb. */
function crown(ctx: Ctx, p: Piece, bend: number, shape: LeafShape, l: number, w: number, look?: LeafLook) {
  ctx.save()
  onStem(ctx, p.len, bend, 1)
  for (const a of [-0.5, 0.5, 0]) {
    ctx.save()
    ctx.rotate(a)
    leaf(ctx, shape, p.len * l * (a ? 0.8 : 1), p.len * w, lighten(p.green, 0.08), look)
    ctx.restore()
  }
  ctx.restore()
}

export function herb(ctx: Ctx, p: Piece) {
  const bend = (p.random() - 0.5) * p.len * 0.2
  const { slug, len } = p
  if (slug === "thyme") return thyme(ctx, p)
  const woody = slug === "rosemary"
  stem(ctx, len, Math.max(1.2, len * (woody ? 0.022 : 0.018)), woody ? "#7a6a52" : darken(p.green, 0.18), bend)
  switch (slug) {
    case "rosemary":
      leaves(ctx, p, bend, { n: 22, shape: "needle", l: 0.14, w: 0.016, spread: 0.55, from: 0.08, under: true })
      if (p.blooms) {
        for (let i = 0; i < 6; i++) {
          ctx.save()
          onStem(ctx, len, bend, 0.4 + p.random() * 0.5)
          floret(ctx, len * 0.03, (p.random() - 0.5) * len * 0.08, len * 0.028, p.color, 5, p.random() * TAU, "#f4f1ff")
          ctx.restore()
        }
      }
      return
    case "basil":
      leaves(ctx, p, bend, { n: 3, shape: "ovate", l: 0.3, w: 0.14, spread: 0.85, look: { gloss: true, veins: 5 } })
      crown(ctx, p, bend, "ovate", 0.16, 0.08, { gloss: true })
      return
    case "sage":
      leaves(ctx, p, bend, { n: 4, shape: "oblong", l: 0.26, w: 0.075, spread: 0.75, look: { pebbled: true, veins: 6 } })
      if (p.blooms) {
        // A spike of purple whorls above the leaves.
        for (let i = 0; i < 5; i++) {
          const t = 0.72 + i * 0.065
          ctx.save()
          onStem(ctx, len, bend, t)
          for (const s of [-1, 1]) floret(ctx, 0, s * len * 0.025, len * 0.03 * (1 - i * 0.1), p.color, 4, s, darken(p.color, 0.3))
          ctx.restore()
        }
      } else {
        crown(ctx, p, bend, "oblong", 0.14, 0.05, { pebbled: true })
      }
      return
    case "oregano": {
      leaves(ctx, p, bend, { n: 6, shape: "round", l: 0.11, w: 0.045, spread: 0.9, from: 0.1 })
      // A loose dome of tiny pink florets at the top.
      const [x, y] = along(len, bend, 1)
      for (let i = 0; i < 14; i++) {
        const a = i * 2.39996
        const d = len * 0.07 * Math.sqrt(i / 14)
        floret(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, len * 0.022, p.blooms ? p.color : "#e0b4d0", 5, a, "#8a4a6a")
      }
      return
    }
    default:
      // Mint, and any herb without its own habit.
      leaves(ctx, p, bend, { n: 5, shape: "serrate", l: 0.24, w: 0.1, spread: 0.85, look: { veins: 5 } })
      crown(ctx, p, bend, "serrate", 0.13, 0.055)
  }
}

/** Thyme: three wiry stems of tiny leaves, pink flower heads at the tips. */
function thyme(ctx: Ctx, p: Piece) {
  for (const a of [-0.35, 0, 0.3]) {
    ctx.save()
    ctx.rotate(a)
    const len = p.len * (a ? 0.8 : 1)
    const bend = (p.random() - 0.5) * len * 0.15
    stem(ctx, len, Math.max(1, len * 0.012), "#8a6f5a", bend)
    for (let i = 0; i < 14; i++) {
      const t = 0.15 + (i / 14) * 0.8
      for (const s of [-1, 1]) {
        ctx.save()
        onStem(ctx, len, bend, t)
        ctx.rotate(s * 0.9)
        leaf(ctx, "elliptic", p.len * 0.05, p.len * 0.018, p.green, { veins: 0, drop: false })
        ctx.restore()
      }
    }
    const [x, y] = along(len, bend, 1)
    for (let i = 0; i < 7; i++) {
      const b = i * 2.39996
      floret(ctx, x + Math.cos(b) * p.len * 0.02, y + Math.sin(b) * p.len * 0.02, p.len * 0.016, p.color, 4, b)
    }
    ctx.restore()
  }
}

/** A five-petal blossom with stamens: cherry (notched) or plum (round). */
export function blossom(ctx: Ctx, x: number, y: number, r: number, color: string, random: () => number, notch = false) {
  ctx.save()
  ctx.translate(x, y)
  const spin = random() * TAU
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.rotate(spin + (i / 5) * TAU)
    petal(ctx, notch ? "notch" : "round", r, r * 0.5, color, { base: 0.3, veins: 2, drop: i === 0 })
    ctx.restore()
  }
  stamens(ctx, 10, r * 0.45, lighten(color, 0.5), "#d99a3a", random, 0.9)
  ctx.fillStyle = darken(color, 0.3)
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.12, 0, TAU)
  ctx.fill()
  ctx.restore()
}

/** A catkin hanging from the current point along +x. */
function catkin(ctx: Ctx, len: number, color: string, fuzzy: boolean) {
  if (fuzzy) {
    // Pussy willow: a silky grey oval in a brown bud scale.
    const g = ctx.createRadialGradient(len * 0.45, -len * 0.08, 0, len * 0.5, 0, len * 0.55)
    g.addColorStop(0, "#fbfaf6")
    g.addColorStop(0.6, "#d9d6cf")
    g.addColorStop(1, "#a7a29a")
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(len * 0.5, 0, len * 0.5, len * 0.27, 0, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = alpha("#ffffff", 0.5)
    ctx.lineWidth = Math.max(0.4, len * 0.02)
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU
      ctx.moveTo(len * 0.5 + Math.cos(a) * len * 0.42, Math.sin(a) * len * 0.22)
      ctx.lineTo(len * 0.5 + Math.cos(a) * len * 0.54, Math.sin(a) * len * 0.3)
    }
    ctx.stroke()
    ctx.fillStyle = "#6a3a2a"
    ctx.beginPath()
    ctx.ellipse(len * 0.04, 0, len * 0.1, len * 0.16, 0, 0, TAU)
    ctx.fill()
    return
  }
  // Hazel and birch: a slim dangling tassel, banded with scales.
  ctx.lineCap = "round"
  ctx.strokeStyle = darken(color, 0.15)
  ctx.lineWidth = len * 0.13
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(len * 0.5, len * 0.12, len, len * 0.05)
  ctx.stroke()
  ctx.strokeStyle = lighten(color, 0.3)
  ctx.lineWidth = len * 0.05
  ctx.setLineDash([len * 0.04, len * 0.06])
  ctx.stroke()
  ctx.setLineDash([])
}

export function branch(ctx: Ctx, p: Piece) {
  const { slug, len, random } = p
  const bend = (random() - 0.5) * len * 0.25
  const birch = slug === "birch"
  const bark = birch ? "#ece7dc" : slug === "willow" ? "#7a3f2e" : p.blooms || slug === "oak" ? BARK : darken(p.green, 0.25)
  stem(ctx, len, Math.max(1.5, len * (birch ? 0.04 : 0.028)), bark, bend)
  if (birch) {
    // Black lenticels across the white bark.
    ctx.strokeStyle = "#2a2622"
    ctx.lineWidth = Math.max(0.6, len * 0.008)
    ctx.beginPath()
    for (let i = 0; i < 9; i++) {
      const t = 0.05 + random() * 0.6
      const [x, y] = along(len, bend, t)
      const a = heading(len, bend, t) + Math.PI / 2
      const h = len * 0.016
      ctx.moveTo(x - Math.cos(a) * h, y - Math.sin(a) * h)
      ctx.lineTo(x + Math.cos(a) * h * 0.4, y + Math.sin(a) * h * 0.4)
    }
    ctx.stroke()
  }

  switch (slug) {
    case "eucalyptus":
      // Round silver-dollar leaves, hugging the stem in pairs.
      for (let i = 0; i < 8; i++) {
        const t = 0.12 + (i / 8) * 0.85
        for (const s of [-1, 1]) {
          ctx.save()
          onStem(ctx, len, bend, t)
          ctx.rotate(s * (1.2 + random() * 0.4))
          const r = len * 0.17 * (1 - t * 0.45)
          leaf(ctx, "round", r, r * 0.5, mix(p.green, i % 3 ? "#e2ebe6" : "#4f6a5a", 0.25), { veins: 3 })
          ctx.restore()
        }
      }
      return
    case "willow":
      for (let i = 0; i < 8; i++) {
        ctx.save()
        onStem(ctx, len, bend, 0.15 + (i / 8) * 0.82)
        ctx.rotate((i % 2 ? 1 : -1) * 0.5)
        catkin(ctx, len * 0.13 * (1 - i * 0.05), "#d9d6cf", true)
        ctx.restore()
      }
      return
    case "oak":
      leaves(ctx, p, bend, { n: 5, shape: "lobed", l: 0.32, w: 0.11, spread: 0.75, alternate: true, from: 0.25, look: { veins: 4 } })
      for (const t of [0.3, 0.42]) {
        // Acorns: a scaly cup holding a glossy nut.
        ctx.save()
        onStem(ctx, len, bend, t)
        ctx.rotate(t > 0.35 ? 1.1 : -1.2)
        ctx.translate(len * 0.06, 0)
        berry(ctx, len * 0.035, 0, len * 0.04, "#a07a3a")
        ctx.fillStyle = "#7a6044"
        ctx.beginPath()
        ctx.arc(0, 0, len * 0.038, -Math.PI / 2, Math.PI / 2)
        ctx.fill()
        ctx.restore()
      }
      return
    case "birch":
      leaves(ctx, p, bend, { n: 7, shape: "serrate", l: 0.15, w: 0.08, spread: 0.85, alternate: true, from: 0.3, look: { veins: 4 } })
      for (const t of [0.35, 0.6]) {
        ctx.save()
        onStem(ctx, len, bend, t)
        ctx.rotate(t < 0.5 ? 1.3 : -1.3)
        catkin(ctx, len * 0.2, "#b8a05a", false)
        ctx.restore()
      }
      return
    case "olive":
      leaves(ctx, p, bend, { n: 11, shape: "lance", l: 0.24, w: 0.032, spread: 0.6, alternate: true, under: true })
      for (const t of [0.45, 0.62, 0.7]) {
        const [x, y] = along(len, bend, t)
        berry(ctx, x + len * 0.02, y + len * 0.04, len * 0.028, t > 0.6 ? "#4a3a4a" : "#7a8a3a")
      }
      return
    case "bay-laurel":
      leaves(ctx, p, bend, { n: 7, shape: "elliptic", l: 0.3, w: 0.085, spread: 0.6, alternate: true, look: { gloss: true, veins: 5 } })
      return
    case "hazel":
      leaves(ctx, p, bend, { n: 4, shape: "serrate", l: 0.2, w: 0.12, spread: 0.8, alternate: true, from: 0.5 })
      for (let i = 0; i < 6; i++) {
        ctx.save()
        onStem(ctx, len, bend, 0.15 + i * 0.12)
        ctx.rotate((i % 2 ? 1 : -1) * 1.35)
        catkin(ctx, len * 0.2, p.color, false)
        ctx.restore()
      }
      return
  }
  if (p.blooms) {
    // Blossom: bare twigs, flowers clustered on spurs, a few buds.
    const notch = slug === "cherry-blossom"
    for (let i = 0; i < 4; i++) {
      ctx.save()
      onStem(ctx, len, bend, 0.3 + i * 0.17)
      ctx.rotate((i % 2 ? 1 : -1) * 0.7)
      twig(ctx, len * 0.2, Math.max(1, len * 0.012), BARK, len * 0.03)
      ctx.restore()
    }
    for (let i = 0; i < 10; i++) {
      const t = 0.25 + random() * 0.75
      const [x, y] = along(len, bend, t)
      const off = (random() - 0.5) * len * 0.18
      const tone = i % 3 ? p.color : lighten(p.color, 0.3)
      if (i % 4 === 3) berry(ctx, x, y + off, len * 0.022, darken(p.color, 0.15))
      else blossom(ctx, x, y + off, len * 0.065, tone, random, notch)
    }
    return
  }
  leaves(ctx, p, bend, { n: 5, shape: "almond", l: 0.24, w: 0.07, spread: 0.7 })
}
