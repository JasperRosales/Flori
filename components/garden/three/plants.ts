import { Euler, Vector3 } from "three"

import type { Flower } from "@/lib/flowers"
import type { BedLayout, Vec3 } from "@/lib/garden/layout"

/**
 * Turns a bed's flowers into instance lists. Every flower in the
 * category is planted as its own clump, coloured from its colour
 * meanings, tall ones at the back and short ones at the front.
 */

export type HeadKind = "disc" | "sun" | "star" | "cup" | "rose" | "spike" | "ball"

type Kind =
  | HeadKind
  | "herb"
  | "shrub"
  | "sapling"
  | "cactus"
  | "fern"
  | "cover"
  | "tuft"

type Spec = {
  kind: Kind
  colors?: string[]
  /** Disc centre colour. */
  center?: string
  /** Stem height range, metres. */
  h?: [number, number]
  /** Head size multiplier. */
  size?: number
  /** Heads hang down: snowdrops, bluebells. */
  nod?: boolean
  /** Foliage colour for herbs, shrubs and saplings. */
  green?: string
}

const specs: Record<string, Spec> = {
  // Romance
  rose: { kind: "rose", h: [0.5, 0.78] },
  "gerbera-daisy": { kind: "disc", center: "#5a3a1a", size: 1.25 },
  carnation: { kind: "rose", size: 0.75, h: [0.4, 0.6] },
  tulip: { kind: "cup" },
  lily: { kind: "cup", size: 1.3, h: [0.6, 0.85] },
  "calla-lily": { kind: "cup", size: 0.9, h: [0.45, 0.65] },
  orchid: { kind: "star", size: 0.8 },
  hydrangea: { kind: "ball", size: 1.3, h: [0.35, 0.5] },
  peony: { kind: "rose", size: 1.35, h: [0.45, 0.6] },
  ranunculus: { kind: "rose", colors: ["#f4978e", "#ffca3a", "#f8f9fa", "#e85d75"], size: 0.8 },
  "sweet-pea": { kind: "disc", colors: ["#e3a6d1", "#b39ddb", "#f8bbd0"], size: 0.7, center: "#f3d1e6", h: [0.55, 0.8] },
  gardenia: { kind: "rose", colors: ["#fbfaf3"], size: 0.9, h: [0.35, 0.5] },
  jasmine: { kind: "shrub", colors: ["#fbfbf5"], green: "#4f7a45" },
  lilac: { kind: "spike", size: 1.3, h: [0.7, 0.95] },
  hyacinth: { kind: "spike", size: 0.9, h: [0.15, 0.25] },
  "baby-s-breath": { kind: "shrub", colors: ["#fbfbf7"], green: "#8aa07a" },
  // Spring
  daffodil: { kind: "disc", center: "#f4a300", h: [0.35, 0.5] },
  crocus: { kind: "cup", colors: ["#9b7fd4", "#f8f9fa", "#f5c542"], size: 0.7, h: [0.1, 0.16] },
  snowdrop: { kind: "cup", colors: ["#f8f9fa"], size: 0.55, nod: true, h: [0.16, 0.24] },
  bluebell: { kind: "spike", colors: ["#5d6fd3"], size: 0.8, h: [0.2, 0.3] },
  "cherry-blossom": { kind: "sapling", colors: ["#f7c6d4", "#fbe3ea"], green: "#e9b7c6", h: [1.1, 1.4] },
  magnolia: { kind: "cup", size: 1.5, h: [0.6, 0.9] },
  azalea: { kind: "shrub", colors: ["#e86a92", "#f29cb8"], green: "#4f7240" },
  camellia: { kind: "rose", h: [0.45, 0.6] },
  wisteria: { kind: "spike", colors: ["#a48fd8", "#c6b6ec"], size: 1.2, h: [0.7, 0.9] },
  iris: { kind: "star", h: [0.5, 0.7] },
  "lily-of-the-valley": { kind: "spike", colors: ["#fbfbf5"], size: 0.55, nod: false, h: [0.15, 0.22] },
  primrose: { kind: "disc", colors: ["#f7e07a", "#f49ac1", "#b39ddb"], center: "#f2c230", size: 0.8, h: [0.1, 0.16] },
  cowslip: { kind: "disc", colors: ["#f2c94c"], center: "#e09b1a", size: 0.6, h: [0.18, 0.26] },
  anemone: { kind: "disc", center: "#22223b" },
  violet: { kind: "disc", center: "#f2c230", size: 0.6, h: [0.08, 0.14] },
  pansy: { kind: "disc", colors: ["#7b2cbf", "#ffca3a", "#f8f9fa"], center: "#2b1d3a", size: 0.85, h: [0.1, 0.16] },
  "forget-me-not": { kind: "disc", colors: ["#7fb3e8"], center: "#f6d95a", size: 0.45, h: [0.15, 0.22] },
  hellebore: { kind: "cup", colors: ["#e8d5e0", "#a05a7a", "#f2f0e6"], size: 0.9, nod: true, h: [0.25, 0.35] },
  // Summer
  sunflower: { kind: "sun", colors: ["#f4b400"], center: "#4a2e17", h: [1.3, 1.85] },
  lavender: { kind: "spike", colors: ["#9b87c9", "#8571bd"], size: 0.8, h: [0.4, 0.55] },
  poppy: { kind: "disc", center: "#1f1a24", h: [0.45, 0.65] },
  dahlia: { kind: "rose", size: 1.3, h: [0.6, 0.85] },
  gladiolus: { kind: "spike", size: 1.3, h: [0.75, 1] },
  zinnia: { kind: "disc", center: "#7a4a1d" },
  delphinium: { kind: "spike", size: 1.4, h: [0.85, 1.1] },
  cosmos: { kind: "disc", center: "#f2c230", h: [0.7, 0.95] },
  freesia: { kind: "cup", colors: ["#f8f9fa", "#ffca3a", "#f4978e"], size: 0.7 },
  snapdragon: { kind: "spike", h: [0.45, 0.6] },
  stock: { kind: "spike", h: [0.4, 0.55] },
  marigold: { kind: "ball", size: 0.9, h: [0.25, 0.4] },
  calendula: { kind: "disc", colors: ["#f77f00", "#ffb703"], center: "#c25e00", h: [0.3, 0.45] },
  nasturtium: { kind: "disc", colors: ["#f77f00", "#e63946", "#ffb703"], center: "#b5541c", size: 0.9, h: [0.12, 0.2] },
  geranium: { kind: "ball", size: 1, h: [0.3, 0.42] },
  petunia: { kind: "cup", colors: ["#c2185b", "#9d4edd", "#f8f9fa"], size: 0.8, h: [0.15, 0.24] },
  echinacea: { kind: "disc", colors: ["#d96c9e"], center: "#a0522d", h: [0.6, 0.8] },
  "black-eyed-susan": { kind: "disc", colors: ["#f4b400"], center: "#3b2416", h: [0.55, 0.75] },
  canna: { kind: "cup", colors: ["#e63946", "#f77f00"], size: 1.3, h: [0.9, 1.2] },
  lisianthus: { kind: "cup", h: [0.45, 0.6] },
  celosia: { kind: "spike", colors: ["#e63946", "#f4a261", "#ffca3a"], size: 1, h: [0.3, 0.45] },
  statice: { kind: "ball", colors: ["#9d7fd4", "#f8f9fa"], size: 0.8, h: [0.4, 0.55] },
  alstroemeria: { kind: "cup", colors: ["#f4978e", "#ffb703", "#e85d75"], size: 0.9, h: [0.55, 0.75] },
  crocosmia: { kind: "spike", colors: ["#e85d04"], size: 0.9, h: [0.6, 0.8] },
  // Wildflowers
  daisy: { kind: "disc", center: "#f2c230", size: 0.6, h: [0.1, 0.18] },
  buttercup: { kind: "cup", colors: ["#f9d71c"], size: 0.55, h: [0.3, 0.45] },
  cornflower: { kind: "disc", colors: ["#4c7ad9"], center: "#3a5fb8", size: 0.7, h: [0.45, 0.65] },
  foxglove: { kind: "spike", colors: ["#c57fb5", "#f2d0e5"], size: 1.5, h: [0.8, 1.05] },
  columbine: { kind: "star", colors: ["#8e7cc3", "#e07aa0"], size: 0.8, h: [0.4, 0.6] },
  "bleeding-heart": { kind: "spike", colors: ["#e0457b"], size: 0.9, h: [0.45, 0.6] },
  lupine: { kind: "spike", colors: ["#6a6fd6", "#c07fd6", "#f2a1c4"], size: 1.3, h: [0.55, 0.8] },
  clematis: { kind: "star", colors: ["#9d7fd4", "#f8f9fa"], size: 1.1, h: [0.8, 1.1] },
  clover: { kind: "ball", size: 0.45, h: [0.08, 0.14] },
  dandelion: { kind: "disc", colors: ["#f9c80e"], center: "#f2b705", size: 0.6, h: [0.15, 0.25] },
  yarrow: { kind: "ball", colors: ["#f8f9fa", "#f4b6c2"], size: 0.9, h: [0.5, 0.7] },
  chamomile: { kind: "disc", colors: ["#fbfbf5"], center: "#f2c230", size: 0.5, h: [0.25, 0.4] },
  "queen-anne-s-lace": { kind: "ball", colors: ["#fbfbf5"], size: 1, h: [0.7, 0.95] },
  thistle: { kind: "ball", colors: ["#a05fb8"], size: 0.75, h: [0.7, 0.95] },
  goldenrod: { kind: "spike", colors: ["#e6b422"], size: 1.2, h: [0.6, 0.85] },
  scabiosa: { kind: "ball", colors: ["#b6a2e0"], size: 0.7, h: [0.45, 0.65] },
  honeysuckle: { kind: "shrub", colors: ["#f5deb3", "#e8a0a8"], green: "#5c7f48" },
  harebell: { kind: "cup", colors: ["#8fa6e0"], size: 0.5, nod: true, h: [0.25, 0.4] },
  "sea-holly": { kind: "ball", colors: ["#7d8fc4"], size: 0.7, h: [0.45, 0.65] },
  // Herbs & foliage
  rosemary: { kind: "herb", colors: ["#8fa6e0"], green: "#6f8a6a" },
  thyme: { kind: "herb", colors: ["#d8a6c8"], green: "#7d8f63" },
  sage: { kind: "herb", colors: ["#8e6cc0"], green: "#93a58b" },
  mint: { kind: "herb", green: "#5f9e57" },
  basil: { kind: "herb", green: "#4f8f3f" },
  oregano: { kind: "herb", colors: ["#e0b4d0"], green: "#6f8b50" },
  "bay-laurel": { kind: "sapling", green: "#3f6b3f", h: [0.75, 0.95] },
  olive: { kind: "sapling", green: "#8ea084", h: [0.95, 1.2] },
  fern: { kind: "fern", green: "#5f8f4f" },
  ivy: { kind: "cover", green: "#3f6b3f" },
  eucalyptus: { kind: "sapling", green: "#8fb0a0", h: [1.1, 1.35] },
  willow: { kind: "sapling", green: "#9ab36a", h: [1.15, 1.4] },
  birch: { kind: "sapling", green: "#a9c27a", h: [1.15, 1.45] },
  oak: { kind: "sapling", green: "#5f7f3f", h: [1, 1.25] },
  mistletoe: { kind: "shrub", colors: ["#f4f1e1"], green: "#8ea05a" },
  holly: { kind: "shrub", colors: ["#c1121f"], green: "#2f5a3a" },
  moss: { kind: "cover", green: "#7a9a4a" },
  hazel: { kind: "sapling", colors: ["#d9c46a"], green: "#7a9a52", h: [0.95, 1.2] },
  // Exotic
  lotus: { kind: "cup", size: 1.3, h: [0.25, 0.35] },
  "bird-of-paradise": { kind: "star", colors: ["#f28c28", "#3a5bbf"], size: 1.1, h: [0.8, 1] },
  protea: { kind: "rose", colors: ["#e8a0a8", "#f4c7c3"], size: 1.4, h: [0.5, 0.7] },
  heliconia: { kind: "spike", colors: ["#d62828", "#f4c430"], size: 1.3, h: [0.7, 0.9] },
  hibiscus: { kind: "disc", center: "#7a1020", size: 1.5, h: [0.6, 0.85] },
  plumeria: { kind: "star", size: 0.9, h: [0.7, 0.9] },
  anthurium: { kind: "star", size: 0.9, h: [0.4, 0.55] },
  passionflower: { kind: "disc", colors: ["#8e7cc3", "#f3f0ff"], center: "#4b2a6b", size: 1.1, h: [0.6, 0.8] },
  agapanthus: { kind: "ball", colors: ["#5b7fd6", "#7b8fe0"], size: 1.3, h: [0.75, 0.95] },
  tuberose: { kind: "spike", colors: ["#f8f9fa"], size: 1, h: [0.6, 0.8] },
  "ginger-lily": { kind: "spike", colors: ["#fbf7ee"], size: 1.1, h: [0.8, 1] },
  "torch-ginger": { kind: "rose", colors: ["#e0475f"], size: 1.2, h: [0.9, 1.1] },
  bromeliad: { kind: "star", colors: ["#e63946", "#f4a261"], size: 1.3, h: [0.12, 0.2] },
  "cactus-flower": { kind: "cactus", colors: ["#f28cb1", "#fbe3ea"] },
  "air-plant": { kind: "tuft", green: "#a9b8a0" },
  "stargazer-lily": { kind: "cup", colors: ["#e75480", "#f8f9fa"], size: 1.3, h: [0.65, 0.85] },
  // Autumn & winter
  chrysanthemum: { kind: "ball", size: 1.1, h: [0.35, 0.5] },
  poinsettia: { kind: "star", size: 1.4, h: [0.3, 0.4] },
  amaryllis: { kind: "cup", size: 1.5, h: [0.5, 0.65] },
  nerine: { kind: "star", colors: ["#f2a2c0", "#f7c4d6"], size: 0.9, h: [0.4, 0.55] },
  cyclamen: { kind: "cup", colors: ["#e05a8a", "#f8f9fa", "#c0306a"], size: 0.7, nod: true, h: [0.18, 0.26] },
  "witch-hazel": { kind: "shrub", colors: ["#f2b632", "#e07a2e"], green: "#7a6a4a" },
  "winter-jasmine": { kind: "shrub", colors: ["#f5c93a"], green: "#4f6b3a" },
  "plum-blossom": { kind: "sapling", colors: ["#f7c6d4", "#fbe9ee"], green: "#6f5a4a", h: [1, 1.3] },
  paperwhite: { kind: "disc", colors: ["#fbfbf5"], center: "#f2d36b", size: 0.6, h: [0.3, 0.45] },
}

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

/** Small seeded PRNG so beds look the same on every visit. */
export function rng(seedText: string) {
  let seed = 0
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) | 0
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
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
