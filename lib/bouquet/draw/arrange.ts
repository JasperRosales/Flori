import { rng } from "@/lib/random"
import { lookOf, type Look } from "../meanings"
import { STEMS_MAX } from "../options"
import type { BouquetItem } from "../state"
import { mix } from "./color"
import { formOf, type Head } from "./heads"
import type { Piece, PieceKind } from "./greens"

/**
 * Lays the stems out as a hand-tied dome, in bouquet space: the ribbon
 * ties them at (0, 0) and the heads open upward, centred on (0, -lift).
 * Big blooms take the middle; spikes and foliage fan out around the rim.
 */

export type Arrangement = {
  /** Radius of the dome of heads. */
  radius: number
  /** Distance from the tie up to the dome's centre. */
  lift: number
  heads: Head[]
  /** Foliage and spikes, drawn behind the heads. */
  rim: Piece[]
  /** Filler sprays, tucked between the heads. */
  fillers: Piece[]
}

const GOLDEN = 2.39996
/** Half the rim arc that foliage fans across, either side of straight up. */
const ARC = 1.85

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

export function arrange(items: BouquetItem[], seed: number): Arrangement {
  const random = rng(`bouquet-${seed}`)

  const stems: { look: Look; k: number; of: number }[] = []
  for (const item of items) {
    const look = lookOf(item.slug, item.tone)
    if (!look) continue
    for (let k = 0; k < item.count && stems.length < STEMS_MAX; k++) {
      stems.push({ look, k, of: item.count })
    }
  }

  const focal = stems.filter((s) => !pieceKind[s.look.kind])
  const lines = stems.filter((s) => pieceKind[s.look.kind] && s.look.kind !== "shrub")
  const sprays = stems.filter((s) => s.look.kind === "shrub")

  const n = Math.max(stems.length, 1)
  const radius = Math.min(Math.max(105 + 30 * Math.sqrt(n), 150), 330)
  const lift = radius + 150

  // Biggest blooms first, so they land in the middle; stems of one item
  // are spread through the order so colours mix.
  const order = focal
    .map((s) => ({ s, key: -(formOf(s.look.slug).scale ?? 1) * 10 + s.k / s.of + random() * 0.05 }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.s)

  const base = (radius * 0.92) / Math.sqrt(Math.max(order.length, 1))
  const spin = random() * Math.PI * 2
  const heads: (Head & { d: number })[] = order.map(({ look }, i) => {
    const d = radius * 0.8 * Math.sqrt(i / Math.max(order.length, 1)) + random() * radius * 0.04
    const a = spin + i * GOLDEN
    const r = Math.min(Math.max(base * (formOf(look.slug).scale ?? 1) * (0.9 + random() * 0.2), 22), 140)
    const x = Math.cos(a) * d * 1.1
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
  // Outer heads first, so the middle of the dome sits on top.
  heads.sort((a, b) => b.d - a.d)

  // Rim: the chosen spikes and foliage, plus a ruff of plain leaves so
  // no bouquet goes out without greenery.
  const ruff = Math.max(3, Math.min(14, Math.round(4 + Math.sqrt(n) * 1.5)) - lines.length)
  const rimStems = [
    ...lines.map(({ look }) => ({ look, kind: pieceKind[look.kind]! })),
    ...Array.from({ length: ruff }, (_, i) => ({
      look: null as Look | null,
      kind: "leaf" as PieceKind,
      green: generalGreens[i % generalGreens.length],
    })),
  ]
  // Shuffle so chosen stems and the ruff alternate around the rim.
  const rimOrder = rimStems
    .map((s) => ({ s, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map((o) => o.s)

  const rim: Piece[] = rimOrder.map((s, i) => {
    const t = rimOrder.length === 1 ? 0.5 : i / (rimOrder.length - 1)
    const a = -Math.PI / 2 + (t - 0.5) * 2 * ARC + (random() - 0.5) * 0.18
    const look = s.look
    const spike = s.kind === "spike"
    const start = radius * (spike ? 0.45 : 0.5)
    return {
      kind: s.kind,
      x: Math.cos(a) * start * 1.1,
      y: -lift + Math.sin(a) * start * 0.9,
      len: radius * (spike ? 0.95 + random() * 0.2 : 0.7 + random() * 0.2) * (look ? Math.sqrt(look.size) : 1),
      angle: a,
      color: look?.color ?? "#5d7d52",
      green: look?.green ?? ("green" in s ? (s.green as string) : "#5d7d52"),
      slug: look?.slug ?? "leaf",
      blooms: look ? look.color.toLowerCase() !== (look.green ?? "").toLowerCase() : false,
      random,
    }
  })

  const fillers: Piece[] = sprays.map(({ look }) => {
    const a = -Math.PI / 2 + (random() - 0.5) * 2 * ARC
    const d = radius * (0.35 + random() * 0.5)
    return {
      kind: "spray",
      x: Math.cos(a) * d * 1.1,
      y: -lift + Math.sin(a) * d * 0.9,
      len: radius * (0.42 + random() * 0.12),
      angle: a + (random() - 0.5) * 0.5,
      color: look.color,
      green: look.green ?? "#6b8a57",
      slug: look.slug,
      blooms: true,
      random,
    }
  })

  return { radius, lift, heads, rim, fillers }
}
