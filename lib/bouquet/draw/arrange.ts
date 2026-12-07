import { rng } from "@/lib/random"
import { lookOf, type Look } from "../meanings"
import { STEMS_MAX } from "../options"
import type { BouquetItem } from "../state"
import { mix } from "./color"
import { sideOn } from "./forms"
import { formOf, type Head } from "./heads"
import type { Piece, PieceKind } from "./greens"

/**
 * Lays the stems out in bouquet space: the ribbon ties them at (0, 0) and
 * they open upward. The shape follows what was chosen:
 *
 * - With flower heads, a hand-tied dome: heads keep a true size against
 *   each other and pack into a dome as big as they need, spikes rise up
 *   behind them, foliage frames them and sprays fill between.
 * - With no heads (lavender, herbs, baby's breath...), a tied bunch:
 *   every stem fans up out of the paper, longest in the middle.
 *
 * Flowers marked primary are drawn biggest and placed in the middle, the
 * rest smaller around them. With none marked (or all of them), every
 * flower is the same size.
 *
 * The paper, the bow and the space the picture gives the bouquet all
 * follow the result, so a single stem and a hundred both look made.
 */

export type Arrangement = {
  /** Radius of the dome the paper wraps. */
  radius: number
  /** Distance from the tie up to the dome's centre. */
  lift: number
  heads: Head[]
  /** Spikes and foliage, drawn behind the heads. */
  rim: Piece[]
  /** Filler sprays, tucked between the heads. */
  fillers: Piece[]
  /** How high above the tie the bouquet reaches, and how far either side. */
  top: number
  half: number
  /** Size of the bow and gathered stems against the usual. */
  bow: number
  /** How widely the paper fans out, 0.5 for a slim posy to 1 for a full dome. */
  fan: number
}

const GOLDEN = 2.39996

const pieceKind: Partial<Record<Look["kind"], PieceKind>> = {
  spike: "spike",
  herb: "herb",
  fern: "fern",
  sapling: "branch",
  cover: "ivy",
  tuft: "tuft",
  shrub: "spray",
}

const generalGreens = ["#5d7d52", "#6b8a57", "#4f6c48", "#7c9a62"]

type Stem = { look: Look; k: number; of: number; primary: boolean }

/** Primary flowers against the rest, when some are primary. */
const PRIMARY = 1.4
const SECONDARY = 0.78

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)

/** Puts stems of one item apart, so colours and kinds mix. */
function spread<T extends Stem>(list: T[], random: () => number) {
  return list
    .map((s) => ({ s, key: s.k / s.of + random() * 0.3 }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.s)
}

/** Whether a head is drawn side-on, and so narrower than it is tall. */
function sideways(slug: string) {
  const form = formOf(slug)
  return form.paint !== "bloom" && sideOn.has(form.paint)
}

/** Primaries in the middle of the list, the rest either side of them. */
function centred<T extends Stem>(list: T[]) {
  const rest = list.filter((s) => !s.primary)
  const mid = Math.ceil(rest.length / 2)
  return [...rest.slice(0, mid), ...list.filter((s) => s.primary), ...rest.slice(mid)]
}

export function arrange(items: BouquetItem[], seed: number): Arrangement {
  const random = rng(`bouquet-${seed}`)

  const stems: Stem[] = []
  for (const item of items) {
    const look = lookOf(item.slug, item.tone)
    if (!look) continue
    for (let k = 0; k < item.count && stems.length < STEMS_MAX; k++) {
      stems.push({ look, k, of: item.count, primary: !!item.primary })
    }
  }
  // Primaries stand out only against stems that aren't.
  const featured = stems.some((s) => s.primary) && stems.some((s) => !s.primary)
  const weight = (s: Stem) => (!featured ? 1 : s.primary ? PRIMARY : SECONDARY)
  // Thin stems grow less than heads, or they'd swamp the bouquet.
  const grow = (s: Stem) => Math.sqrt(weight(s))

  const kindOf = (s: Stem) => pieceKind[s.look.kind]
  const focal = stems.filter((s) => !kindOf(s))
  const spikes = centred(spread(stems.filter((s) => kindOf(s) === "spike"), random))
  const greens = spread(stems.filter((s) => kindOf(s) && kindOf(s) !== "spike" && kindOf(s) !== "spray"), random)
  const sprays = spread(stems.filter((s) => kindOf(s) === "spray"), random)
  const thin = spikes.length + greens.length + sprays.length

  // Primaries first, so they land in the middle; the rest mixed.
  const order = focal
    .map((s) => ({ s, key: -weight(s) * 10 + s.k / s.of + random() * 0.3 }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.s)

  // Pack the heads by area, at a head size of 1: each sits as far out as
  // the room the ones before it took.
  const fps = order.map((s) => {
    const side = sideways(s.look.slug)
    return { s: weight(s), area: side ? 0.6 : 1, side }
  })
  let used = 0
  const unit = fps.map((fp) => {
    const d = 0.9 * Math.sqrt(used)
    used += fp.area * fp.s * fp.s
    return d
  })
  const rawR = fps.reduce((m, fp, i) => Math.max(m, unit[i] + fp.s), 0)
  // Heads stay a believable size: big when few, smaller when many.
  const mean = fps.reduce((sum, fp) => sum + fp.s, 0) / Math.max(fps.length, 1)
  const H = rawR ? clamp((130 + 24 * Math.sqrt(order.length)) / rawR, 42, 90 / Math.sqrt(mean)) : 60
  const bunch = order.length === 0

  // Thin stems need room of their own round a small dome.
  const thinR = thin ? 70 + 24 * Math.sqrt(thin) : 0
  const radius = Math.max(bunch ? thinR * 0.8 : Math.max(rawR * H, thinR * 0.75), 90)
  const lift = radius * 0.9 + 160

  const spin = random() * Math.PI * 2
  const heads: (Head & { d: number })[] = order.map(({ look }, i) => {
    const fp = fps[i]
    const d = unit[i] * H + random() * H * 0.08
    const a = spin + i * GOLDEN
    const r = clamp(H * fp.s * (0.92 + random() * 0.16), 16, 150)
    const x = Math.cos(a) * d * 1.05
    const y = -lift + Math.sin(a) * d * 0.9
    return {
      slug: look.slug,
      x,
      y,
      r,
      rot: random() * Math.PI * 2,
      // Side-on flowers face out along their stem, away from the tie.
      dir: Math.atan2(y, x),
      // No two stems of a colour are quite alike.
      color: mix(look.color, random() > 0.5 ? "#ffffff" : "#000000", random() * 0.08),
      center: look.center,
      random,
      d,
    }
  })
  // Balance the heads over the stems: a few placed on the spiral can lean.
  const mass = heads.reduce((sum, h) => sum + h.r * h.r, 0)
  if (mass) {
    const cx = heads.reduce((sum, h) => sum + h.x * h.r * h.r, 0) / mass
    const cy = heads.reduce((sum, h) => sum + (h.y + lift) * h.r * h.r, 0) / mass
    for (const h of heads) {
      h.x -= cx
      h.y -= cy
      h.dir = Math.atan2(h.y, h.x)
    }
  }
  // Outer heads first, so the middle of the dome sits on top.
  heads.sort((a, b) => b.d - a.d)

  const piece = (s: Stem | null, kind: PieceKind, x: number, y: number, a: number, len: number, green?: string): Piece => ({
    kind,
    x,
    y,
    len,
    angle: a,
    color: s?.look.color ?? "#5d7d52",
    green: s?.look.green ?? green ?? "#5d7d52",
    slug: s?.look.slug ?? "leaf",
    blooms: s ? s.look.color.toLowerCase() !== (s.look.green ?? "").toLowerCase() : false,
    random,
  })
  const ruffGreen = (i: number) => generalGreens[i % generalGreens.length]
  const jitter = (amount: number) => (random() - 0.5) * amount

  const rim: Piece[] = []
  const fillers: Piece[] = []

  if (bunch) {
    // A tied bunch: stems fan up out of the paper's mouth, the middle ones
    // longest, so the tips make a soft dome.
    const all = centred(spread([...spikes, ...greens, ...sprays], random))
    const n = all.length
    const fan = clamp(0.12 + 0.07 * n, 0.2, 0.8)
    const mouth = lift - radius * 0.76
    // A few plain leaves either side, so the bunch has a collar.
    const collar = clamp(Math.round(n / 2), 2, 5)
    for (let i = 0; i < collar; i++) {
      const side = i % 2 ? 1 : -1
      const a = -Math.PI / 2 + side * (fan + 0.3 + random() * 0.25)
      rim.push(piece(null, "leaf", side * radius * 0.2, -mouth + 40, a, (radius * 1.1 + 70) * (0.85 + random() * 0.2), ruffGreen(i)))
    }
    all.forEach((s, i) => {
      const t = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2
      const a = -Math.PI / 2 + t * fan + jitter(0.12)
      const kind = kindOf(s)!
      const reach = (radius * 2 + 150) * grow(s) * (1 - 0.22 * t * t) * (0.92 + random() * 0.16)
      const len = kind === "spray" ? reach * 0.72 : kind === "herb" || kind === "tuft" ? reach * 0.85 : reach
      const target = kind === "spray" ? fillers : rim
      const p = piece(s, kind, t * radius * 0.35, -mouth + 30, a, len)
      // In a big bunch, only some stems show their leaves.
      if (kind === "spike" && n > 6) p.bare = i % Math.ceil(n / 6) !== 0
      target.push(p)
    })
  } else {
    // Spikes rise behind the heads, fairly upright; their florets start
    // about where the dome ends.
    const upright = clamp(0.3 + 0.12 * spikes.length, 0.4, 1)
    spikes.forEach((s, i) => {
      const t = spikes.length === 1 ? 0 : (i / (spikes.length - 1) - 0.5) * 2
      const a = -Math.PI / 2 + t * upright + jitter(0.15)
      const hidden = radius * 0.8
      const shown = clamp(H * 3.2, radius * 0.45, radius * 0.95) * grow(s) * (0.9 + random() * 0.2)
      const p = piece(s, "spike", Math.cos(a) * radius * 0.15, -lift + radius * 0.2, a, hidden + shown)
      p.from = hidden / (hidden + shown)
      if (spikes.length > 6) p.bare = i % Math.ceil(spikes.length / 6) !== 0
      rim.push(p)
    })

    // Foliage frames the dome: the chosen greens, and plain leaves to
    // close the gaps, all round the upper side.
    const ruff = Math.max(2, clamp(Math.round(radius / 32), 3, 12) - greens.length)
    const frame: (Stem | null)[] = [...greens, ...Array.from({ length: ruff }, () => null)]
      .map((s) => ({ s, key: random() }))
      .sort((a, b) => a.key - b.key)
      .map((o) => o.s)
    frame.forEach((s, i) => {
      const t = frame.length === 1 ? 0 : (i / (frame.length - 1) - 0.5) * 2
      const kind = s ? kindOf(s)! : "leaf"
      // Ivy trails lower; everything else stays above the paper.
      const wide = kind === "ivy" ? 1.7 : 1.3
      const a = -Math.PI / 2 + t * wide + jitter(0.18)
      const out =
        kind === "fern" || kind === "branch" ? H * 2.2 : kind === "herb" || kind === "ivy" ? H * 1.7 : kind === "tuft" ? H : H * 0.9 * Math.min(1, mean)
      const len = (radius * 0.7 + out * (s ? grow(s) : 1)) * (0.9 + random() * 0.2)
      const d = radius * 0.3
      rim.push(piece(s, kind, Math.cos(a) * d * 1.1, -lift + Math.sin(a) * d * 0.9, a, len, ruffGreen(i)))
    })

    // Sprays: clouds tucked into the gaps, centred where they land.
    sprays.forEach((s, i) => {
      const t = sprays.length === 1 ? jitter(0.6) : (i / (sprays.length - 1) - 0.5) * 2
      const a = -Math.PI / 2 + t * 1.4 + jitter(0.3)
      const d = radius * (0.5 + random() * 0.35)
      const len = H * 2 * grow(s) * (0.9 + random() * 0.2)
      const cx = Math.cos(a) * d * 1.05
      const cy = -lift + Math.sin(a) * d * 0.9
      fillers.push(piece(s, "spray", cx - Math.cos(a) * len * 0.45, cy - Math.sin(a) * len * 0.45, a + jitter(0.4), len))
    })
  }

  const fan = bunch ? clamp(0.4 + thin * 0.05, 0.45, 1) : clamp(0.42 + order.length * 0.06 + thin * 0.03, 0.5, 1)

  // How far everything reaches, the paper (its sheets fanned) included.
  const paperTop = lift + radius * 1.05
  let top = paperTop
  let half = radius * 0.72 * Math.cos(0.3 * fan) + paperTop * Math.sin(0.3 * fan)
  for (const h of heads) {
    top = Math.max(top, -h.y + h.r * (sideways(h.slug) ? 1.2 : 1))
    half = Math.max(half, Math.abs(h.x) + h.r)
  }
  for (const p of [...rim, ...fillers]) {
    const tx = p.x + Math.cos(p.angle) * p.len
    const ty = p.y + Math.sin(p.angle) * p.len
    top = Math.max(top, -ty + p.len * 0.06)
    half = Math.max(half, Math.abs(tx) + p.len * 0.06)
  }

  return { radius, lift, heads, rim, fillers, top, half, bow: clamp(radius / 220, 0.62, 1), fan }
}
