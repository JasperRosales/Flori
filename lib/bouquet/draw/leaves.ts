import { alpha, darken, lighten, mix } from "./color"
import type { Ctx } from "./kit"
import { paintPetal } from "./petal"

/**
 * Leaves, one shape per kind of foliage, each drawn from its stalk at
 * (0, 0) out along +x and painted by petal.ts with a midrib and veins.
 *
 * almond: the plain bouquet leaf. ovate: broad near the base (basil).
 * serrate: ovate with a toothed edge (mint, birch). lance: long and
 * slender (willow, olive). elliptic: even, pointed (bay). lobed: oak.
 * round: oregano, eucalyptus. needle: rosemary, thyme. holly: spiny.
 * oblong: soft and blunt (sage). ivy: five-pointed.
 */
export type LeafShape =
  | "almond"
  | "ovate"
  | "serrate"
  | "lance"
  | "elliptic"
  | "lobed"
  | "round"
  | "needle"
  | "holly"
  | "oblong"
  | "ivy"

/** Half-width along the leaf, u from 0 (stalk) to 1 (tip). */
function profile(shape: LeafShape, u: number) {
  switch (shape) {
    case "ovate":
    case "serrate":
      return Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.9) * (1.1 - u * 0.25)
    case "lance":
    case "needle":
      return Math.sin(Math.PI * Math.pow(u, 0.65))
    case "round":
      return Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2)))
    case "oblong":
      return Math.pow(Math.sin(Math.PI * u), 0.45)
    case "lobed":
      return Math.sin(Math.PI * Math.pow(u, 0.9)) * (0.72 + 0.28 * Math.abs(Math.sin(u * Math.PI * 4.5)))
    case "holly":
      return Math.sin(Math.PI * u) * (0.82 + 0.25 * Math.abs(Math.sin(u * Math.PI * 3.5)))
    default:
      return Math.sin(Math.PI * Math.pow(u, 0.85))
  }
}

function trace(ctx: Ctx, shape: LeafShape, len: number, w: number) {
  if (shape === "ivy") {
    // Five points: a long tip, two side lobes, two small ones at the base.
    const pts: [number, number][] = [
      [0, 0], [len * 0.05, -w * 0.55], [len * 0.2, -w * 0.95], [len * 0.38, -w * 0.5],
      [len * 0.55, -w * 0.82], [len * 0.7, -w * 0.32], [len, 0],
    ]
    ctx.beginPath()
    ctx.moveTo(0, 0)
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      ctx.quadraticCurveTo((x0 + x1) / 2 + (i % 2 ? -1 : 1) * len * 0.03, (y0 + y1) / 2, x1, y1)
    }
    for (let i = pts.length - 2; i >= 0; i--) {
      const [x0, y0] = pts[i + 1]
      const [x1, y1] = pts[i]
      ctx.quadraticCurveTo((x0 + x1) / 2 + (i % 2 ? 1 : -1) * len * 0.03, -(y0 + y1) / 2, x1, -y1)
    }
    ctx.closePath()
    return
  }
  const steps = shape === "serrate" || shape === "holly" ? 28 : 16
  const edge: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    let hw = profile(shape, u) * w
    // Teeth: every other point pulled in.
    if (shape === "serrate" && i % 2 && u > 0.1 && u < 0.95) hw *= 0.86
    if (shape === "holly" && i % 4 === 2 && u > 0.08 && u < 0.95) hw *= 1.22
    edge.push([len * u, hw])
  }
  ctx.beginPath()
  ctx.moveTo(0, 0)
  for (const [x, y] of edge) ctx.lineTo(x, -y)
  for (let i = edge.length - 1; i >= 0; i--) ctx.lineTo(edge[i][0], edge[i][1])
  ctx.closePath()
}

export type LeafLook = {
  /** Side veins either side of the midrib. */
  veins?: number
  /** Glossy leaves (bay, holly, basil) carry a bright streak. */
  gloss?: boolean
  /** Shows its pale underside (olive). */
  under?: boolean
  /** Fine dimples (sage). */
  pebbled?: boolean
  drop?: boolean
}

export function leaf(ctx: Ctx, shape: LeafShape, len: number, w: number, color: string, look: LeafLook = {}) {
  const tone = look.under ? mix(color, "#dfe6da", 0.45) : color
  const veins = look.veins ?? (shape === "needle" ? 0 : 4)
  paintPetal(ctx, () => trace(ctx, shape, len, w), len, w, tone, {
    base: 0.22,
    veins: 0,
    rim: shape === "needle" ? 0 : 0.5,
    drop: look.drop,
    relief: 0.9,
    tip: lighten(tone, 0.08),
    inside: () => {
      // Midrib, then side veins angled toward the tip.
      ctx.lineCap = "round"
      ctx.strokeStyle = alpha(lighten(tone, 0.35), 0.7)
      ctx.lineWidth = Math.max(0.5, w * (shape === "needle" ? 0.25 : 0.08))
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(len * 0.92, 0)
      ctx.stroke()
      if (veins) {
        ctx.strokeStyle = alpha(shape === "lobed" ? lighten(tone, 0.25) : darken(tone, 0.3), 0.4)
        ctx.lineWidth = Math.max(0.4, w * 0.045)
        ctx.beginPath()
        for (let i = 1; i <= veins; i++) {
          const x = len * (0.1 + (i / (veins + 1)) * 0.75)
          for (const s of [-1, 1]) {
            ctx.moveTo(x, 0)
            ctx.quadraticCurveTo(x + len * 0.08, s * w * 0.35, x + len * 0.16, s * w * 0.75)
          }
        }
        ctx.stroke()
      }
      if (look.pebbled) {
        ctx.fillStyle = alpha("#ffffff", 0.16)
        for (let i = 0; i < 26; i++) {
          const u = 0.08 + ((i * 0.618) % 1) * 0.85
          const y = (((i * 0.382) % 1) - 0.5) * w * 1.4
          ctx.beginPath()
          ctx.arc(len * u, y, w * 0.07, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      if (look.gloss) {
        const g = ctx.createLinearGradient(0, -w, 0, w * 0.2)
        g.addColorStop(0, alpha("#ffffff", 0))
        g.addColorStop(0.55, alpha("#ffffff", 0.3))
        g.addColorStop(1, alpha("#ffffff", 0))
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(len * 0.45, -w * 0.35, len * 0.32, w * 0.16, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    },
  })
}
