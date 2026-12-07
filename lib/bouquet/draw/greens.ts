import { alpha, darken, lighten, mix } from "./color"
import type { Ctx } from "./kit"
import { leaf } from "./leaves"
import { spray } from "./sprays"
import { drawSpike } from "./spikes"
import { branch, herb } from "./sprigs"
import { TAU, onStem, stem, type Piece, type PieceKind } from "./twig"

/**
 * Everything in a bouquet that is not a head: flower spikes (spikes.ts),
 * herbs and branches (sprigs.ts), filler sprays (sprays.ts), and here the
 * plain leaves, fern, ivy, moss and air plant. A piece starts at (x, y),
 * deep in the bouquet, and reaches out along `angle` for `len`.
 */

export type { Piece, PieceKind }

/** The ruff of plain greenery round every bouquet: salal-like leaves. */
function plainLeaf(ctx: Ctx, p: Piece) {
  const bend = (p.random() - 0.5) * p.len * 0.25
  stem(ctx, p.len, Math.max(1.2, p.len * 0.02), darken(p.green, 0.2), bend)
  for (let i = 0; i < 4; i++) {
    const t = 0.25 + (i / 4) * 0.72
    ctx.save()
    onStem(ctx, p.len, bend, t)
    ctx.rotate((i % 2 ? 1 : -1) * 0.6 + (p.random() - 0.5) * 0.3)
    const tint = mix(p.green, i % 2 ? "#2f4a2a" : "#d9e4c8", 0.1 + p.random() * 0.1)
    leaf(ctx, "almond", p.len * 0.32 * (1 - t * 0.35), p.len * 0.1 * (1 - t * 0.3), tint, { gloss: true, veins: 5 })
    ctx.restore()
  }
  ctx.save()
  onStem(ctx, p.len, bend, 1)
  leaf(ctx, "almond", p.len * 0.22, p.len * 0.07, p.green, { gloss: true, veins: 4 })
  ctx.restore()
}

/** A fern frond: pinnae either side, each finely cut, shortening to the tip. */
function fern(ctx: Ctx, p: Piece) {
  const bend = (p.random() - 0.5) * p.len * 0.3
  stem(ctx, p.len, Math.max(1.2, p.len * 0.016), darken(p.green, 0.2), bend)
  const n = 15
  for (let i = 0; i < n; i++) {
    const t = 0.08 + (i / n) * 0.9
    for (const side of [-1, 1]) {
      ctx.save()
      onStem(ctx, p.len, bend, t)
      ctx.rotate(side * 1.0)
      const l = p.len * 0.22 * (1 - t * 0.75)
      const tone = mix(p.green, side > 0 ? "#2a4022" : "#cfe0b8", 0.12)
      // Each pinna is a row of little lobes.
      for (let k = 0; k < 6; k++) {
        ctx.save()
        ctx.translate(l * (k / 6), 0)
        ctx.rotate(0.9)
        leaf(ctx, "round", l * 0.22 * (1 - k * 0.1), l * 0.07, tone, { veins: 0, drop: k === 0 })
        ctx.rotate(-1.8)
        leaf(ctx, "round", l * 0.22 * (1 - k * 0.1), l * 0.07, tone, { veins: 0, drop: false })
        ctx.restore()
      }
      ctx.strokeStyle = darken(p.green, 0.2)
      ctx.lineWidth = Math.max(0.5, p.len * 0.005)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(l, 0)
      ctx.stroke()
      ctx.restore()
    }
  }
}

function ivy(ctx: Ctx, p: Piece) {
  if (p.slug === "moss") return moss(ctx, p)
  const bend = (p.random() - 0.5) * p.len * 0.5
  stem(ctx, p.len, Math.max(1, p.len * 0.014), "#6b5a42", bend)
  for (let i = 0; i < 7; i++) {
    const t = 0.12 + (i / 7) * 0.88
    ctx.save()
    onStem(ctx, p.len, bend, t)
    ctx.rotate((i % 2 ? 1 : -1) * 1.1 + (p.random() - 0.5) * 0.4)
    const r = p.len * 0.17 * (1 - t * 0.35)
    leaf(ctx, "ivy", r, r * 0.55, mix(p.green, "#20321f", (i % 3) * 0.1), { gloss: true, veins: 2 })
    ctx.restore()
  }
}

/** A cushion of moss: a soft mound of tiny fronds. */
function moss(ctx: Ctx, p: Piece) {
  const r = p.len * 0.3
  ctx.save()
  ctx.translate(p.len * 0.55, 0)
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r)
  g.addColorStop(0, lighten(p.green, 0.25))
  g.addColorStop(1, darken(p.green, 0.3))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(0, 0, r, r * 0.75, 0, 0, TAU)
  ctx.fill()
  ctx.lineCap = "round"
  ctx.lineWidth = Math.max(0.5, r * 0.025)
  for (let i = 0; i < 120; i++) {
    const a = p.random() * TAU
    const d = Math.sqrt(p.random())
    const x = Math.cos(a) * r * d
    const y = Math.sin(a) * r * 0.75 * d
    ctx.strokeStyle = alpha(i % 3 ? lighten(p.green, 0.3) : darken(p.green, 0.25), 0.8)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a + 1) * r * 0.08, y + Math.sin(a + 1) * r * 0.08)
    ctx.stroke()
  }
  ctx.restore()
}

/** Air plant: a rosette of silvery, tapering leaves curling outward. */
function tuft(ctx: Ctx, p: Piece) {
  ctx.save()
  ctx.translate(p.len * 0.25, 0)
  const n = 14
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + p.random() * 0.2
    const l = p.len * (0.32 + p.random() * 0.2)
    const curl = (i % 2 ? 1 : -1) * l * 0.25
    const tone = mix(p.green, "#eef2ea", (i % 3) * 0.14)
    ctx.save()
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(0, -l * 0.07)
    ctx.quadraticCurveTo(l * 0.6, -l * 0.05 + curl * 0.3, l, curl)
    ctx.quadraticCurveTo(l * 0.6, l * 0.05 + curl * 0.3, 0, l * 0.07)
    ctx.closePath()
    const g = ctx.createLinearGradient(0, 0, l, 0)
    g.addColorStop(0, darken(tone, 0.2))
    g.addColorStop(1, lighten(tone, 0.2))
    ctx.fillStyle = g
    ctx.fill()
    ctx.strokeStyle = alpha(darken(tone, 0.35), 0.4)
    ctx.lineWidth = Math.max(0.5, l * 0.01)
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

const painters: Record<PieceKind, (ctx: Ctx, p: Piece) => void> = {
  spike: (ctx, p) => drawSpike(ctx, p),
  leaf: plainLeaf,
  herb,
  fern,
  branch,
  ivy,
  tuft,
  spray,
}

export function drawPiece(ctx: Ctx, p: Piece) {
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.rotate(p.angle)
  if (p.kind === "spike" || p.kind === "tuft" || p.slug === "moss") {
    // These don't cast their own shadows, so the whole piece casts one.
    // Shadows ignore the transform, so scale them by hand.
    const m = ctx.getTransform()
    const k = Math.hypot(m.a, m.b)
    ctx.shadowColor = "rgba(30, 20, 15, 0.28)"
    ctx.shadowBlur = p.len * 0.05 * k
    ctx.shadowOffsetY = p.len * 0.02 * k
  }
  painters[p.kind](ctx, p)
  ctx.restore()
}
