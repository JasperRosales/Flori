import { alpha, darken, edgeOf, lighten } from "./color"
import { baseOf } from "./petal"
import type { Bloom, Center } from "./forms"
import { TAU, dot, outline, petal, petalPath, seeds, shift, stamens, type Ctx } from "./kit"

/**
 * The general flower: rings of petals round a centre, face up. Petal
 * count, shape, markings and the centre are set per flower in forms.ts.
 */

export type Paint = {
  r: number
  color: string
  /** The garden spec's centre colour, when it has one. */
  center?: string
  random: () => number
}

const LEAF = "#5d8452"

const centerSize: Record<Center, number> = {
  seeds: 0.28,
  dot: 0.1,
  stamens: 0.32,
  cone: 0.28,
  trumpet: 0.38,
  eye: 0.16,
  pod: 0.2,
  corona: 0.55,
  column: 0.75,
  cushion: 0.4,
  buds: 0.2,
  boss: 0.26,
  none: 0,
}

function mark(ctx: Ctx, f: Bloom, len: number, w: number, color: string, random: () => number) {
  const ink = f.markColor ?? darken(color, 0.5)
  switch (f.mark) {
    case "veins": {
      ctx.strokeStyle = alpha(ink, 0.45)
      ctx.lineWidth = Math.max(0.5, len * 0.014)
      for (const s of [-0.35, 0, 0.35]) {
        ctx.beginPath()
        ctx.moveTo(len * 0.05, 0)
        ctx.quadraticCurveTo(len * 0.4, s * w * 0.5, len * 0.75, s * w)
        ctx.stroke()
      }
      break
    }
    case "spots": {
      for (let i = 0; i < 7; i++) {
        const u = 0.18 + random() * 0.4
        dot(ctx, len * u, (random() - 0.5) * w * 0.7, Math.max(0.8, len * 0.022), alpha(ink, 0.75))
      }
      break
    }
    case "blotch":
    case "face": {
      const reach = f.mark === "face" ? 0.55 : 0.32
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, len * reach)
      g.addColorStop(0, alpha(ink, 0.95))
      g.addColorStop(0.7, alpha(ink, 0.8))
      g.addColorStop(1, alpha(ink, 0))
      ctx.fillStyle = g
      ctx.fill()
      if (f.mark === "face") {
        ctx.strokeStyle = alpha(ink, 0.6)
        ctx.lineWidth = Math.max(0.5, len * 0.012)
        for (const s of [-0.5, -0.2, 0.2, 0.5]) {
          ctx.beginPath()
          ctx.moveTo(len * 0.3, s * w * 0.4)
          ctx.lineTo(len * 0.72, s * w * 0.9)
          ctx.stroke()
        }
      }
      break
    }
    case "bar": {
      petalPath(ctx, "point", len * 0.85, w * 0.28, len * 0.04)
      ctx.fillStyle = alpha(lighten(color, 0.55), 0.7)
      ctx.fill()
      break
    }
  }
}

function petals(ctx: Ctx, f: Bloom, p: Paint, color: string) {
  const layers = f.layers ?? 1
  const width = f.width ?? 0.3
  const narrow = f.shape === "strap" || f.shape === "point"
  for (let k = 0; k < layers; k++) {
    const len = p.r * (1 - k * (0.5 / Math.max(layers, 2)))
    const w = p.r * width * (1 - k * 0.08)
    // Inner rings sit in the shade of the outer ones' cups.
    const tone = k === 0 ? color : shift(color, layers > 2 ? -0.03 * k : 0.04 * k)
    const offset = (k * Math.PI) / f.petals + p.random() * 0.5
    const top = k === layers - 1
    for (let i = 0; i < f.petals; i++) {
      ctx.save()
      ctx.rotate(offset + (i / f.petals) * TAU + (p.random() - 0.5) * 0.12)
      const l = len * (0.92 + p.random() * 0.12)
      const each = shift(tone, (p.random() - 0.5) * 0.08)
      petal(ctx, f.shape, l, w, each, {
        phase: p.random() * 6,
        base: top ? 0.32 : 0.22,
        crease: narrow,
        veins: f.mark === "veins" || narrow ? 0 : f.petals > 12 ? 2 : 4,
        inside: f.mark && top ? () => mark(ctx, f, l, w, each, p.random) : undefined,
      })
      ctx.restore()
    }
  }
}

function center(ctx: Ctx, f: Bloom, p: Paint, color: string) {
  const kind = f.center ?? "seeds"
  const size = p.r * (f.centerSize ?? centerSize[kind])
  const c = f.centerColor ?? p.center
  const { random } = p
  switch (kind) {
    case "seeds":
      seeds(ctx, size, c ?? "#e0a92a", Math.round(10 + size * 0.9))
      break
    case "dot":
      dot(ctx, 0, 0, size, c ?? darken(color, 0.5))
      break
    case "stamens":
      stamens(ctx, 12, size, lighten(c ?? "#f2c230", 0.35), c ?? "#d9a21b", random, 0.8)
      dot(ctx, 0, 0, size * 0.15, "#8ea05a")
      break
    case "cone": {
      const tone = c ?? (f.leafy ? color : "#7a4a1d")
      const g = ctx.createRadialGradient(-size * 0.3, -size * 0.3, 0, 0, 0, size)
      g.addColorStop(0, lighten(tone, 0.25))
      g.addColorStop(1, darken(tone, 0.35))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, size, 0, TAU)
      ctx.fill()
      for (let i = 0; i < 26; i++) {
        const d = size * 0.85 * Math.sqrt((i + 0.5) / 26)
        const a = i * 2.39996
        dot(ctx, Math.cos(a) * d, Math.sin(a) * d, size * 0.07, alpha(lighten(tone, 0.45), 0.8))
      }
      break
    }
    case "trumpet": {
      const tone = c ?? "#f4a300"
      ctx.beginPath()
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * TAU
        const rr = size * (1 + 0.07 * Math.sin(a * 12))
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
      }
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size)
      g.addColorStop(0, darken(tone, 0.4))
      g.addColorStop(0.55, tone)
      g.addColorStop(1, lighten(tone, 0.2))
      ctx.fillStyle = g
      ctx.fill()
      outline(ctx, tone, size * 2)
      stamens(ctx, 6, size * 0.4, "#f6e6a0", "#e8b10f", random, 0.6)
      break
    }
    case "eye":
      dot(ctx, 0, 0, size, c ?? "#f6d95a")
      dot(ctx, 0, 0, size * 0.45, darken(c ?? "#f6d95a", 0.35))
      break
    case "pod": {
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU
        dot(ctx, Math.cos(a) * size * 1.6, Math.sin(a) * size * 1.6, size * 0.12, "#1f1a24")
      }
      dot(ctx, 0, 0, size, "#8a9a7a")
      ctx.strokeStyle = "#2a2a30"
      ctx.lineWidth = Math.max(0.6, size * 0.08)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(Math.cos(a) * size * 0.9, Math.sin(a) * size * 0.9)
        ctx.stroke()
      }
      break
    }
    case "corona": {
      // Passionflower filaments, banded purple, white and the bloom's colour.
      ctx.lineCap = "round"
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * TAU + random() * 0.03
        const bands: [number, number, string][] = [
          [0.12, 0.3, "#4b2a6b"],
          [0.3, 0.5, "#f5f0ff"],
          [0.5, 1, darken(color, 0.15)],
        ]
        ctx.lineWidth = Math.max(0.6, size * 0.025)
        for (const [a0, a1, col] of bands) {
          ctx.strokeStyle = col
          ctx.beginPath()
          ctx.moveTo(Math.cos(a) * size * a0, Math.sin(a) * size * a0)
          ctx.lineTo(Math.cos(a) * size * a1, Math.sin(a) * size * a1)
          ctx.stroke()
        }
      }
      dot(ctx, 0, 0, size * 0.18, "#9fbf6a")
      stamens(ctx, 5, size * 0.3, "#b9cf7a", "#e8d35a", random, 1)
      break
    }
    case "column": {
      const a = random() * TAU
      const l = p.r * 0.75
      ctx.strokeStyle = lighten(color, 0.25)
      ctx.lineWidth = Math.max(1, p.r * 0.05)
      ctx.lineCap = "round"
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l)
      ctx.stroke()
      for (let i = 0; i < 12; i++) {
        const t = 0.6 + random() * 0.32
        dot(ctx, Math.cos(a) * l * t + (random() - 0.5) * p.r * 0.08, Math.sin(a) * l * t + (random() - 0.5) * p.r * 0.08, p.r * 0.025, "#f2c230")
      }
      for (let i = 0; i < 5; i++) {
        const s = a + (i - 2) * 0.25
        dot(ctx, Math.cos(a) * l + Math.cos(s) * p.r * 0.05, Math.sin(a) * l + Math.sin(s) * p.r * 0.05, p.r * 0.03, darken(color, 0.4))
      }
      break
    }
    case "cushion": {
      dot(ctx, 0, 0, size, lighten(color, 0.3))
      for (let i = 0; i < 46; i++) {
        const d = size * 0.92 * Math.sqrt((i + 0.5) / 46)
        const a = i * 2.39996
        dot(ctx, Math.cos(a) * d, Math.sin(a) * d, size * 0.07, i % 3 ? lighten(color, 0.55) : darken(color, 0.2))
      }
      break
    }
    case "buds": {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU
        const d = i ? size * 0.6 : 0
        dot(ctx, Math.cos(a) * d, Math.sin(a) * d, size * 0.3, "#9fae3a")
        dot(ctx, Math.cos(a) * d, Math.sin(a) * d - size * 0.08, size * 0.12, "#e8c23a")
      }
      break
    }
    case "boss": {
      const tone = c ?? "#22223b"
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * TAU
        dot(ctx, Math.cos(a) * size * 1.4, Math.sin(a) * size * 1.4, size * 0.1, tone)
      }
      dot(ctx, 0, 0, size, tone)
      dot(ctx, -size * 0.25, -size * 0.25, size * 0.3, alpha("#ffffff", 0.18))
      break
    }
    case "none":
      break
  }
}

/** A trumpet seen from above: one lobed disc, dark in the throat, pleated between lobes. */
function corolla(ctx: Ctx, f: Bloom, p: Paint, color: string) {
  const R = p.r
  const n = f.petals
  const trace = () => {
    ctx.beginPath()
    for (let k = 0; k <= 120; k++) {
      const a = (k / 120) * TAU
      const lobe = Math.pow(Math.abs(Math.cos((n * a) / 2)), 0.6)
      const rr = R * (0.8 + 0.2 * lobe + 0.012 * Math.sin(a * n * 5))
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
    }
    ctx.closePath()
  }
  const m = ctx.getTransform()
  const k = Math.hypot(m.a, m.b)
  ctx.save()
  trace()
  ctx.shadowColor = "rgba(40, 20, 10, 0.3)"
  ctx.shadowBlur = Math.min(R * 0.15 * k, 24)
  ctx.shadowOffsetY = R * 0.05 * k
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R)
  g.addColorStop(0, baseOf(color, 0.7))
  g.addColorStop(0.4, color)
  g.addColorStop(1, lighten(color, 0.15))
  ctx.fillStyle = g
  ctx.fill()
  ctx.shadowColor = "transparent"
  ctx.clip()
  const light = ctx.createLinearGradient(-R, -R, R, R)
  light.addColorStop(0, alpha("#fffaf2", 0.22))
  light.addColorStop(0.5, alpha("#ffffff", 0))
  light.addColorStop(1, alpha("#24140c", 0.2))
  ctx.fillStyle = light
  ctx.fillRect(-R, -R, R * 2, R * 2)
  ctx.lineCap = "round"
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU
    // A soft ridge down each lobe and a pleat between lobes.
    ctx.strokeStyle = alpha("#fffaf2", 0.16)
    ctx.lineWidth = R * 0.1
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3)
    ctx.lineTo(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85)
    ctx.stroke()
    const b = a + Math.PI / n
    ctx.strokeStyle = alpha(darken(color, 0.5), 0.3)
    ctx.lineWidth = Math.max(0.6, R * 0.02)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(b) * R * 0.85, Math.sin(b) * R * 0.85)
    ctx.stroke()
    // Dark veins running out of the throat.
    ctx.strokeStyle = alpha(darken(color, 0.55), 0.35)
    ctx.lineWidth = Math.max(0.4, R * 0.01)
    ctx.beginPath()
    for (const s of [-0.22, 0, 0.22]) {
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(Math.cos(a + s * 0.5) * R * 0.3, Math.sin(a + s * 0.5) * R * 0.3, Math.cos(a + s) * R * 0.62, Math.sin(a + s) * R * 0.62)
    }
    ctx.stroke()
  }
  trace()
  ctx.strokeStyle = alpha(lighten(color, 0.45), 0.4)
  ctx.lineWidth = R * 0.04
  ctx.stroke()
  ctx.restore()
  trace()
  ctx.strokeStyle = alpha(edgeOf(color), 0.3)
  ctx.lineWidth = Math.max(0.5, R * 0.011)
  ctx.stroke()
}

export function paintBloom(ctx: Ctx, f: Bloom, p: Paint) {
  const color = f.leafy ? LEAF : p.color
  if (f.fused) corolla(ctx, f, p, color)
  else petals(ctx, f, p, color)
  center(ctx, f, p, f.leafy ? p.color : color)
}
