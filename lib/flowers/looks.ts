/**
 * How each flower looks when it is drawn: the 3D garden and the bouquet
 * maker both read this. `kind` is the head shape; colours default to the
 * flower's colour meanings when a spec leaves them out.
 */

export type HeadKind = "disc" | "sun" | "star" | "cup" | "rose" | "spike" | "ball"

export type Kind =
  | HeadKind
  | "herb"
  | "shrub"
  | "sapling"
  | "cactus"
  | "fern"
  | "cover"
  | "tuft"

export type Spec = {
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

export const specs: Record<string, Spec> = {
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
