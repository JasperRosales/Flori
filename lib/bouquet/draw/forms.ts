import type { Shape } from "./kit"
import type { LeafShape } from "./leaves"

/**
 * How each flower is drawn in the bouquet picture. Most are a "bloom":
 * petals in rings round a centre, tuned per flower. The ones with a shape
 * of their own (tulip, calla, orchid, iris, protea...) get a painter.
 */

export type Center =
  | "seeds"
  | "dot"
  | "stamens"
  | "cone"
  | "trumpet"
  | "eye"
  | "pod"
  | "corona"
  | "column"
  | "cushion"
  | "buds"
  | "boss"
  | "none"

/** veins: lines down each petal. spots: freckles. blotch: dark base.
 *  bar: a pale stripe down the middle. face: a pansy's dark face. */
export type Mark = "veins" | "spots" | "blotch" | "bar" | "face"

export type Bloom = {
  paint: "bloom"
  petals: number
  layers?: number
  shape: Shape
  /** Petal half-width, as a share of the head's radius. */
  width?: number
  center?: Center
  centerSize?: number
  centerColor?: string
  mark?: Mark
  markColor?: string
  /** Petals in leaf green, the centre in the chosen colour (bromeliad). */
  leafy?: boolean
  /** One flared trumpet with lobes, not separate petals (petunia). */
  fused?: boolean
}

export type Painter =
  | "rose"
  | "ranunculus"
  | "peony"
  | "carnation"
  | "pompon"
  | "tulip"
  | "calla"
  | "bell"
  | "lily"
  | "orchid"
  | "iris"
  | "pinwheel"
  | "protea"
  | "thistle"
  | "seaholly"
  | "umbel"
  | "pea"
  | "anthurium"
  | "bird"
  | "funnel"

export type Special = { paint: Painter; variant?: string }

export type Form = (Bloom | Special) & {
  /** Head size against the bouquet's usual. */
  scale?: number
  /** Small flowers come several to a stem. */
  cluster?: number
}

/** Painters that show a flower from the side, pointing away from the tie. */
export const sideOn = new Set<Painter>(["tulip", "calla", "bell", "thistle", "bird", "funnel"])

const b = (petals: number, shape: Shape, rest: Omit<Bloom, "paint" | "petals" | "shape"> & { scale?: number; cluster?: number } = {}): Form => ({
  paint: "bloom",
  petals,
  shape,
  ...rest,
})

export const forms: Record<string, Form> = {
  // Romance
  rose: { paint: "rose" },
  "gerbera-daisy": b(20, "strap", { layers: 2, width: 0.15, center: "seeds", centerSize: 0.3, scale: 1.05 }),
  carnation: { paint: "carnation" },
  tulip: { paint: "tulip" },
  lily: { paint: "lily", scale: 1.15 },
  "calla-lily": { paint: "calla" },
  orchid: { paint: "orchid" },
  hydrangea: { paint: "umbel", variant: "hydrangea", scale: 1.15 },
  peony: { paint: "peony", scale: 1.1 },
  ranunculus: { paint: "ranunculus", scale: 0.9 },
  "sweet-pea": { paint: "pea", cluster: 3, scale: 0.8 },
  gardenia: { paint: "pinwheel", variant: "double" },
  // Spring
  daffodil: b(6, "point", { width: 0.3, center: "trumpet", centerSize: 0.4 }),
  crocus: { paint: "tulip", variant: "goblet", scale: 0.75 },
  snowdrop: { paint: "bell", variant: "drop", cluster: 2, scale: 0.75 },
  magnolia: b(6, "wide", { layers: 2, width: 0.42, center: "cone", centerSize: 0.2, centerColor: "#b9a64e", scale: 1.25 }),
  camellia: b(8, "wide", { layers: 3, width: 0.42, center: "stamens", centerColor: "#f2c230" }),
  iris: { paint: "iris" },
  anemone: b(6, "round", { width: 0.5, center: "boss", centerSize: 0.28 }),
  violet: b(5, "round", { width: 0.5, mark: "veins", center: "eye", cluster: 3, scale: 0.6 }),
  pansy: b(5, "round", { width: 0.62, mark: "face", markColor: "#2b1d3a", center: "dot", centerColor: "#f2c230", centerSize: 0.08 }),
  primrose: b(5, "notch", { width: 0.55, center: "eye", cluster: 3, scale: 0.7 }),
  cowslip: { paint: "bell", variant: "bell", cluster: 4, scale: 0.55 },
  "forget-me-not": b(5, "round", { width: 0.52, center: "eye", cluster: 7, scale: 0.42 }),
  hellebore: b(5, "wide", { width: 0.55, center: "stamens", centerColor: "#e8d36a", mark: "spots" }),
  // Summer
  sunflower: b(24, "point", { layers: 2, width: 0.13, center: "seeds", centerSize: 0.48, scale: 1.55 }),
  poppy: b(4, "ruffle", { width: 0.78, center: "pod", centerSize: 0.2, mark: "blotch", markColor: "#1f1a24", scale: 1.1 }),
  dahlia: { paint: "pompon", variant: "dahlia", scale: 1.15 },
  zinnia: b(14, "round", { layers: 3, width: 0.2, center: "cone", centerSize: 0.18 }),
  cosmos: b(8, "notch", { width: 0.36, center: "seeds", centerSize: 0.2, centerColor: "#f2c230" }),
  freesia: { paint: "funnel", cluster: 3, scale: 0.75 },
  marigold: { paint: "pompon", variant: "ruffle" },
  calendula: b(18, "strap", { layers: 3, width: 0.13, center: "seeds", centerSize: 0.26 }),
  nasturtium: b(5, "wide", { width: 0.55, mark: "veins", center: "dot", centerSize: 0.1 }),
  geranium: { paint: "umbel", variant: "five" },
  petunia: b(5, "round", { fused: true, center: "dot", centerSize: 0.1 }),
  echinacea: b(14, "strap", { width: 0.12, center: "cone", centerSize: 0.34 }),
  "black-eyed-susan": b(13, "strap", { width: 0.15, center: "cone", centerSize: 0.28 }),
  canna: b(5, "ruffle", { width: 0.4, mark: "spots", center: "none", scale: 1.15 }),
  lisianthus: { paint: "rose", variant: "open" },
  statice: { paint: "umbel", variant: "paper" },
  alstroemeria: b(6, "point", { width: 0.32, mark: "spots", center: "stamens", cluster: 3, scale: 0.7 }),
  // Wildflowers
  daisy: b(24, "strap", { width: 0.1, center: "seeds", centerSize: 0.26, scale: 0.85 }),
  buttercup: b(5, "wide", { width: 0.55, center: "stamens", centerColor: "#c9a400", cluster: 2, scale: 0.6 }),
  cornflower: b(9, "fringe", { layers: 2, width: 0.3, center: "dot", centerSize: 0.14 }),
  columbine: b(5, "point", { layers: 2, width: 0.3, center: "stamens", centerColor: "#f2c230" }),
  clematis: b(6, "point", { width: 0.42, mark: "bar", center: "stamens", centerColor: "#f3e6b0", scale: 1.1 }),
  clover: { paint: "umbel", variant: "tube", scale: 0.6 },
  dandelion: b(34, "strap", { layers: 4, width: 0.05, center: "none", scale: 0.8 }),
  yarrow: { paint: "umbel", variant: "flat" },
  chamomile: b(16, "strap", { width: 0.1, center: "cone", centerSize: 0.3, cluster: 3, scale: 0.55 }),
  "queen-anne-s-lace": { paint: "umbel", variant: "lace", scale: 1.15 },
  thistle: { paint: "thistle" },
  scabiosa: b(12, "ruffle", { width: 0.28, center: "cushion", centerSize: 0.4 }),
  harebell: { paint: "bell", variant: "bell", cluster: 3, scale: 0.65 },
  "sea-holly": { paint: "seaholly" },
  // Exotic
  lotus: b(8, "point", { layers: 3, width: 0.34, center: "seeds", centerSize: 0.22, centerColor: "#c9c24a", scale: 1.2 }),
  "bird-of-paradise": { paint: "bird", scale: 1.3 },
  protea: { paint: "protea", scale: 1.25 },
  hibiscus: b(5, "wide", { width: 0.62, mark: "blotch", center: "column", scale: 1.2 }),
  plumeria: { paint: "pinwheel" },
  anthurium: { paint: "anthurium" },
  passionflower: b(10, "strap", { width: 0.17, center: "corona", centerSize: 0.55, scale: 1.1 }),
  "torch-ginger": { paint: "protea", variant: "torch", scale: 1.15 },
  bromeliad: b(12, "strap", { width: 0.14, leafy: true, center: "cone", centerSize: 0.32 }),
  "cactus-flower": b(14, "point", { layers: 2, width: 0.2, center: "stamens", centerColor: "#f6e27a" }),
  "stargazer-lily": { paint: "lily", variant: "stargazer", scale: 1.2 },
  // Autumn & winter
  chrysanthemum: { paint: "pompon", variant: "mum", scale: 1.05 },
  poinsettia: b(7, "point", { layers: 2, width: 0.3, mark: "veins", center: "buds", scale: 1.25 }),
  amaryllis: b(6, "point", { layers: 2, width: 0.42, mark: "bar", center: "stamens", centerColor: "#f8f3e6", scale: 1.25 }),
  nerine: b(6, "ruffle", { width: 0.12, center: "stamens", centerSize: 0.9 }),
  cyclamen: { paint: "bell", variant: "swept", cluster: 2, scale: 0.75 },
  paperwhite: b(6, "point", { width: 0.32, center: "trumpet", centerSize: 0.22, centerColor: "#f2d36b", cluster: 4, scale: 0.5 }),
  agapanthus: { paint: "umbel", variant: "trumpet", scale: 1.15 },
}

/**
 * Florets along a spike. bud: tight ovals (lavender). star: open five-
 * petal florets. bell: hanging bells. pea: pea flowers. ruffle: frilled
 * florets. heart: bleeding hearts. claw: lobster-claw bracts. plume:
 * feathery. panicle: a cone of tiny florets. tube: slim trumpets.
 */
export type Floret = "bud" | "star" | "bell" | "pea" | "ruffle" | "heart" | "claw" | "plume" | "panicle" | "tube"

export type SpikeForm = {
  floret: Floret
  count: number
  /** Floret size, as a share of the spike's length. */
  size: number
  /** How far the spike bows over, 0 to 1. */
  arch?: number
  /** Florets on one side only, like foxglove. */
  oneSided?: boolean
  /** Where along the stem the florets start, 0 to 1. */
  from?: number
  spots?: boolean
  eye?: string
  /** Leaves low on the stem, below the florets. */
  leaves?: SpikeLeaves
}

/** palmate: a hand of leaflets on one stalk (lupine). */
export type SpikeLeaves = { shape: LeafShape | "palmate"; n: number; l: number; w: number; spread?: number; color?: string }

export const spikes: Record<string, SpikeForm> = {
  lilac: { floret: "panicle", count: 70, size: 0.05, from: 0.35, leaves: { shape: "ovate", n: 2, l: 0.24, w: 0.12 } },
  hyacinth: { floret: "star", count: 34, size: 0.085, from: 0.5, leaves: { shape: "lance", n: 3, l: 0.42, w: 0.05, spread: 0.25 } },
  bluebell: { floret: "bell", count: 6, size: 0.11, arch: 0.35, oneSided: true, from: 0.4, leaves: { shape: "lance", n: 2, l: 0.4, w: 0.035, spread: 0.2 } },
  wisteria: { floret: "pea", count: 30, size: 0.06, arch: 0.3, from: 0.25, leaves: { shape: "elliptic", n: 6, l: 0.1, w: 0.035, spread: 0.9 } },
  "lily-of-the-valley": { floret: "bell", count: 7, size: 0.075, arch: 0.45, oneSided: true, from: 0.35, leaves: { shape: "elliptic", n: 1, l: 0.6, w: 0.13, spread: 0.12 } },
  lavender: { floret: "bud", count: 40, size: 0.052, from: 0.45, leaves: { shape: "needle", n: 4, l: 0.16, w: 0.018, spread: 0.5, color: "#8fa38a" } },
  gladiolus: { floret: "ruffle", count: 8, size: 0.12, oneSided: true, from: 0.3, leaves: { shape: "lance", n: 2, l: 0.5, w: 0.04, spread: 0.15 } },
  delphinium: { floret: "star", count: 18, size: 0.08, from: 0.3, eye: "#2b2240", leaves: { shape: "lobed", n: 2, l: 0.2, w: 0.1 } },
  snapdragon: { floret: "pea", count: 14, size: 0.1, from: 0.35, leaves: { shape: "lance", n: 4, l: 0.14, w: 0.03, spread: 0.6 } },
  stock: { floret: "ruffle", count: 16, size: 0.075, from: 0.3, leaves: { shape: "oblong", n: 3, l: 0.18, w: 0.045, spread: 0.6, color: "#8fa38a" } },
  celosia: { floret: "plume", count: 70, size: 0.1, from: 0.4, leaves: { shape: "ovate", n: 2, l: 0.22, w: 0.09 } },
  crocosmia: { floret: "tube", count: 9, size: 0.08, arch: 0.5, oneSided: true, from: 0.35, leaves: { shape: "lance", n: 1, l: 0.55, w: 0.035, spread: 0.18 } },
  foxglove: { floret: "bell", count: 8, size: 0.13, arch: 0.1, oneSided: true, from: 0.3, spots: true, leaves: { shape: "ovate", n: 2, l: 0.22, w: 0.09 } },
  "bleeding-heart": { floret: "heart", count: 7, size: 0.09, arch: 0.6, oneSided: true, from: 0.3, leaves: { shape: "lobed", n: 2, l: 0.18, w: 0.08 } },
  lupine: { floret: "pea", count: 34, size: 0.06, from: 0.35, leaves: { shape: "palmate", n: 1, l: 0.16, w: 0.025 } },
  goldenrod: { floret: "plume", count: 70, size: 0.07, arch: 0.25, from: 0.35, leaves: { shape: "lance", n: 5, l: 0.14, w: 0.025, spread: 0.5 } },
  heliconia: { floret: "claw", count: 6, size: 0.13, from: 0.3, leaves: { shape: "elliptic", n: 1, l: 0.5, w: 0.12, spread: 0.3 } },
  tuberose: { floret: "star", count: 12, size: 0.08, from: 0.4, eye: "#f3e7c4", leaves: { shape: "lance", n: 3, l: 0.3, w: 0.025, spread: 0.35 } },
  "ginger-lily": { floret: "ruffle", count: 6, size: 0.15, from: 0.62, leaves: { shape: "elliptic", n: 3, l: 0.3, w: 0.07, spread: 0.5 } },
}
