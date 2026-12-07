import { paintBloom, type Paint } from "./bloom"
import { forms, sideOn, type Form, type Painter } from "./forms"
import { TAU, shadow, type Ctx } from "./kit"
import { umbel } from "./clusters"
import { carnation, peony, pinwheel, pompon, protea, ranunculus, rose } from "./layered"
import { anthurium, iris, lily, orchid, pea, seaholly } from "./shaped"
import { bell, bird, calla, funnel, thistle, tulip } from "./side"

/**
 * A flower head in the bouquet, drawn the way forms.ts says that flower
 * looks. Side-on flowers turn to face away from the ribbon; small ones
 * come as a little cluster.
 */

export type Head = {
  slug: string
  x: number
  y: number
  r: number
  /** Spin for face-up flowers. */
  rot: number
  /** Direction away from the ribbon, for side-on flowers. */
  dir: number
  color: string
  center?: string
  random: () => number
}

const painters: Record<Painter, (ctx: Ctx, p: Paint, variant?: string) => void> = {
  rose,
  ranunculus,
  peony,
  carnation,
  pompon,
  pinwheel,
  protea,
  umbel,
  tulip,
  calla,
  bell,
  funnel,
  lily,
  orchid,
  iris,
  thistle,
  seaholly,
  pea,
  anthurium,
  bird,
}

const fallback: Form = { paint: "bloom", petals: 12, shape: "round", width: 0.2, center: "seeds" }

export function formOf(slug: string): Form {
  return forms[slug] ?? fallback
}

function paintOne(ctx: Ctx, form: Form, p: Paint, turn: number, side: boolean) {
  ctx.save()
  ctx.rotate(turn)
  // Side-on flowers aren't round: their petals cast their own shadows.
  if (!side) shadow(ctx, p.r)
  if (form.paint === "bloom") paintBloom(ctx, form, p)
  else painters[form.paint](ctx, p, form.variant)
  ctx.restore()
}

export function drawHead(ctx: Ctx, h: Head) {
  const form = formOf(h.slug)
  const side = form.paint !== "bloom" && sideOn.has(form.paint)
  const turn = (jitter: number) => (side ? h.dir + Math.PI / 2 + jitter : h.rot + jitter * 4)
  const n = form.cluster ?? 1
  ctx.save()
  ctx.translate(h.x, h.y)
  if (n === 1) {
    paintOne(ctx, form, { r: h.r, color: h.color, center: h.center, random: h.random }, turn(0), side)
  } else {
    // A small cluster: one in the middle, the rest round it.
    const small = h.r * (n > 4 ? 0.42 : 0.58)
    for (let i = 0; i < n; i++) {
      const a = h.rot + (i / Math.max(1, n - 1)) * TAU
      const d = i === n - 1 ? 0 : h.r * (side ? 0.4 : 0.5)
      ctx.save()
      ctx.translate(Math.cos(a) * d, Math.sin(a) * d)
      const p = { r: small * (0.9 + h.random() * 0.2), color: h.color, center: h.center, random: h.random }
      paintOne(ctx, form, p, turn((h.random() - 0.5) * 0.5), side)
      ctx.restore()
    }
  }
  ctx.restore()
}
