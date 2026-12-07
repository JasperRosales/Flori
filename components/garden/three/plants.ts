import { Euler, Vector3 } from "three"

import type { Flower } from "@/lib/flowers"
import type { BedLayout, Vec3 } from "@/lib/garden/layout"
import { specs, type HeadKind, type Kind } from "@/lib/flowers/looks"
import { rng } from "@/lib/random"

export type { HeadKind } from "@/lib/flowers/looks"
export { rng }

/**
 * Turns a bed's flowers into instance lists. Every flower in the
 * category is planted as its own clump, coloured from its colour
 * meanings, tall ones at the back and short ones at the front.
 */

const defaultHeight: Record<Kind, [number, number]> = {
  disc: [0.3, 0.55],
  sun: [1.3, 1.8],
  star: [0.3, 0.55],
  cup: [0.3, 0.5],
  rose: [0.45, 0.7],
  spike: [0.45, 0.7],
  ball: [0.35, 0.6],
  herb: [0.3, 0.4],
  shrub: [0.45, 0.6],
  sapling: [1, 1.3],
  cactus: [0.35, 0.5],
  fern: [0.35, 0.45],
  cover: [0.08, 0.12],
  tuft: [0.15, 0.2],
}

const headScale: Record<HeadKind, number> = {
  disc: 0.06,
  sun: 0.17,
  star: 0.06,
  cup: 0.065,
  rose: 0.07,
  spike: 0.22,
  ball: 0.05,
}

/** Typical height of a flower's planting; drives row order. */
function heightOf(slug: string) {
  const spec = specs[slug] ?? { kind: "disc" as Kind }
  const [a, b] = spec.h ?? defaultHeight[spec.kind]
  const extra = spec.kind === "spike" ? 0.25 * (spec.size ?? 1) : 0
  return (a + b) / 2 + extra
}

export type Inst = { p: Vec3; r?: Vec3; s: Vec3 | number; c?: string }

export type Planting = {
  stems: Inst[]
  leaves: Inst[]
  heads: Record<HeadKind, Inst[]>
  centers: Inst[]
  sunCenters: Inst[]
  bushes: Inst[]
  dots: Inst[]
  /** Blossom on sapling canopies; sways with the canopy. */
  blossoms: Inst[]
  trunks: Inst[]
  canopies: Inst[]
  pots: Inst[]
  tufts: Inst[]
}

const greens = ["#5d7d52", "#6b8a57", "#577349", "#7c9a62", "#4f6c48"]
const up = new Vector3()
const euler = new Euler()

/** Soften very saturated meaning colours toward the garden's light. */
function soften(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const mix = (v: number, w: number) => Math.round(v * 0.88 + w * 0.12)
  const r = mix((n >> 16) & 255, 240)
  const g = mix((n >> 8) & 255, 229)
  const b = mix(n & 255, 215)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`
}

export type PlantOptions = {
  /** Bed-local area to plant in, as [x0, x1, z0, z1]. */
  area?: [number, number, number, number]
  /** Plants per clump. */
  clump?: number
  /** Ground height inside the bed. */
  ground?: number
}

export function plantBed(
  bed: BedLayout,
  flowers: Flower[],
  options: PlantOptions = {}
): Planting {
  const random = rng(bed.key)
  const between = (a: number, b: number) => a + (b - a) * random()
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)]

  const out: Planting = {
    stems: [],
    leaves: [],
    heads: { disc: [], sun: [], star: [], cup: [], rose: [], spike: [], ball: [] },
    centers: [],
    sunCenters: [],
    bushes: [],
    dots: [],
    blossoms: [],
    trunks: [],
    canopies: [],
    pots: [],
    tufts: [],
  }

  const [x0, x1, z0, z1] = options.area ?? [
    -bed.width / 2 + 0.18,
    bed.width / 2 - 0.18,
    -bed.depth / 2 + 0.18,
    bed.depth / 2 - 0.15,
  ]
  const ground = options.ground ?? 0

  // Rows from back (tall) to front (short).
  const sorted = [...flowers].sort((a, b) => heightOf(b.slug) - heightOf(a.slug))
  const rows = sorted.length > 12 ? 4 : 3
  const perRow = Math.ceil(sorted.length / rows)

  sorted.forEach((flower, index) => {
    const row = Math.floor(index / perRow)
    const col = index % perRow
    const inRow = Math.min(perRow, sorted.length - row * perRow)
    const spec = specs[flower.slug] ?? { kind: "disc" }
    const colors = (
      spec.colors ?? flower.colorMeanings?.map((c) => c.hex) ?? ["#f4978e"]
    ).map(soften)

    // Stagger alternate rows so clumps interlock.
    const fx = (col + 0.5 + (row % 2 ? 0.25 : -0.1)) / inRow
    const cx = x0 + (x1 - x0) * Math.min(Math.max(fx, 0.04), 0.96)
    const cz = z0 + ((z1 - z0) * (row + 0.5)) / rows
    const [hMin, hMax] = spec.h ?? defaultHeight[spec.kind]
    const size = spec.size ?? 1
    const count =
      spec.kind === "sapling" || spec.kind === "cactus" || spec.kind === "fern"
        ? 1
        : spec.kind === "herb" || spec.kind === "shrub"
          ? 2
          : (options.clump ?? 4)
    const spread = Math.min((x1 - x0) / inRow, (z1 - z0) / rows) * 0.42

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + random()
      const d = count === 1 ? 0 : spread * (0.35 + random() * 0.65)
      const x = cx + Math.cos(a) * d
      const z = cz + Math.sin(a) * d * 0.7
      const color = colors[i % colors.length]
      const green = spec.green ?? pick(greens)

      switch (spec.kind) {
        case "herb": {
          const r = between(0.14, 0.2)
          out.bushes.push({ p: [x, ground + r * 0.45, z], s: [r, r * 0.8, r], c: green })
          if (spec.colors) sprinkle(out.dots, [x, ground + r * 0.45, z], r, color, 7, random)
          break
        }
        case "shrub": {
          const r = between(0.18, 0.25)
          out.bushes.push({ p: [x, ground + r * 0.5, z], s: [r, r * 0.85, r], c: green })
          sprinkle(out.dots, [x, ground + r * 0.5, z], r, color, 14, random)
          break
        }
        case "cover": {
          const r = between(0.16, 0.22)
          out.bushes.push({ p: [x, ground + 0.01, z], s: [r, r * 0.28, r], c: green })
          break
        }
        case "sapling": {
          const h = between(hMin, hMax)
          const r = between(0.2, 0.27)
          out.pots.push({ p: [x, ground, z], s: [0.12, 0.2, 0.12] })
          const trunkColor = flower.slug === "birch" ? "#ece7df" : "#6f5a4a"
          out.trunks.push({ p: [x, ground + 0.18, z], s: [0.018, h - 0.18, 0.018], c: trunkColor })
          out.canopies.push({
            p: [x, ground + h + r * 0.4, z],
            r: [0, random() * 6, 0],
            s: [r, r * (flower.slug === "willow" ? 1.25 : 0.9), r],
            c: green,
          })
          if (spec.colors)
            sprinkle(out.blossoms, [x, ground + h + r * 0.4, z], r, color, 34, random, 0.6)
          break
        }
        case "cactus": {
          out.pots.push({ p: [x, ground, z], s: [0.11, 0.16, 0.11] })
          out.bushes.push({ p: [x, ground + 0.32, z], s: [0.085, 0.22, 0.085], c: "#5f8a5a" })
          out.heads.disc.push({ p: [x, ground + 0.54, z], r: [0.2, 0, 0], s: 0.05, c: color })
          out.centers.push({ p: [x, ground + 0.54, z], r: [0.2, 0, 0], s: 0.05, c: "#f6e27a" })
          break
        }
        case "fern": {
          for (let k = 0; k < 8; k++) {
            out.leaves.push({
              p: [x, ground + 0.02, z],
              r: [0, (k / 8) * Math.PI * 2 + random() * 0.3, 0.55 + random() * 0.25],
              s: between(0.32, 0.42),
              c: green,
            })
          }
          break
        }
        case "tuft": {
          out.tufts.push({ p: [x, ground, z], r: [0, random() * 6, 0], s: [0.9, 0.18, 0.9], c: green })
          out.heads.spike.push({ p: [x, ground + 0.12, z], s: [0.1, 0.12, 0.1], c: "#e58bb0" })
          break
        }
        default: {
          growFlower(out, spec.kind, {
            x,
            z,
            ground,
            h: between(hMin, hMax),
            color,
            center: spec.center,
            scale: headScale[spec.kind] * size * between(0.85, 1.15),
            nod: spec.nod,
            green,
            thick: spec.kind === "sun",
            random,
          })
          if (spec.kind === "rose" && i === 0) {
            const r = 0.2 * size
            out.bushes.push({ p: [cx, ground + r * 0.6, cz], s: [r, r * 0.9, r], c: "#4d6e45" })
          }
        }
      }
    }
  })

  return out
}

/** Little flowers or berries dotted over a bush or canopy. */
export function sprinkle(
  list: Inst[],
  [x, y, z]: Vec3,
  r: number,
  color: string,
  count: number,
  random: () => number,
  size = 1
) {
  for (let k = 0; k < count; k++) {
    const theta = random() * Math.PI * 2
    const phi = Math.acos(1 - random() * 1.2)
    list.push({
      p: [
        x + Math.sin(phi) * Math.cos(theta) * r * 1.02,
        y + Math.cos(phi) * r * 0.85,
        z + Math.sin(phi) * Math.sin(theta) * r * 1.02,
      ],
      s: (0.018 + random() * 0.01) * size,
      c: color,
    })
  }
}

type Grow = {
  x: number
  z: number
  ground: number
  h: number
  color: string
  center?: string
  scale: number
  nod?: boolean
  green: string
  thick?: boolean
  random: () => number
}

/** Stem, two leaves and a head, leaning a little toward the sundial. */
export function growFlower(out: Planting, kind: HeadKind, g: Grow) {
  const { x, z, ground, h, color, scale, random } = g
  const lean: Vec3 = [(random() - 0.3) * 0.18, 0, (random() - 0.5) * 0.12]
  const w = g.thick ? 0.03 : 0.013
  out.stems.push({ p: [x, ground, z], r: lean, s: [w, h, w] })

  euler.set(lean[0], 0, lean[2])
  up.set(0, h, 0).applyEuler(euler)
  const top: Vec3 = [x + up.x, ground + up.y, z + up.z]

  for (let k = 0; k < 2; k++) {
    up.set(0, h * (0.18 + k * 0.22), 0).applyEuler(euler)
    out.leaves.push({
      p: [x + up.x, ground + up.y, z + up.z],
      r: [0, random() * Math.PI * 2, 0.35 + random() * 0.3],
      s: g.thick ? 0.32 : 0.11 + random() * 0.05,
      c: g.green,
    })
  }

  const tilt =
    kind === "sun" ? 1.15 : kind === "spike" ? 0 : kind === "cup" ? 0.15 : 0.45
  const yaw = (random() - 0.5) * 0.6
  const head: Inst = {
    p: top,
    r: g.nod ? [Math.PI * 0.85, yaw, 0] : [tilt + lean[0], yaw, lean[2]],
    s: kind === "spike" ? [scale * 0.9, scale * 1.4, scale * 0.9] : scale,
    c: color,
  }
  out.heads[kind].push(head)
  if (kind === "disc" || kind === "sun") {
    const list = kind === "sun" ? out.sunCenters : out.centers
    list.push({ ...head, c: g.center ?? "#f2c230" })
  }
}
