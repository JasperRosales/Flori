/**
 * The choices for wrapping a bouquet. Each list keeps its default first.
 */

export type WrapId = "kraft" | "tissue" | "blush" | "sage" | "ink"
export type RibbonId = "ivory" | "crimson" | "rose" | "sage" | "gold"
export type TableId = "linen" | "walnut" | "plaster"
export type HandId = "pen" | "script" | "typewriter"

export type Wrap = {
  id: WrapId
  label: string
  /** Main sheet colour. */
  paper: string
  /** Fold and edge highlight. */
  light: string
  /** Shadowed side of a fold. */
  shade: string
}

export type Ribbon = { id: RibbonId; label: string; color: string }

export type Table = { id: TableId; label: string; base: string; ink: string }

export type Hand = { id: HandId; label: string; sample: string }

export const wraps: Wrap[] = [
  { id: "kraft", label: "Kraft", paper: "#c9a47e", light: "#dcbd98", shade: "#a8835f" },
  { id: "tissue", label: "White tissue", paper: "#f1ede6", light: "#fbf9f5", shade: "#d6cfc4" },
  { id: "blush", label: "Blush", paper: "#e7b9b2", light: "#f3d3cd", shade: "#c9938b" },
  { id: "sage", label: "Sage", paper: "#a3b5a5", light: "#bfcdbf", shade: "#7f9482" },
  { id: "ink", label: "Ink black", paper: "#34303a", light: "#4a4551", shade: "#221f26" },
]

export const ribbons: Ribbon[] = [
  { id: "ivory", label: "Ivory satin", color: "#efe6d6" },
  { id: "crimson", label: "Crimson", color: "#a3192b" },
  { id: "rose", label: "Dusty rose", color: "#cf8592" },
  { id: "sage", label: "Sage", color: "#5f7f6c" },
  { id: "gold", label: "Gold", color: "#c49a3f" },
]

export const tables: Table[] = [
  { id: "linen", label: "Sage linen", base: "#aebaa9", ink: "#ffffff" },
  { id: "walnut", label: "Walnut", base: "#5b3f2f", ink: "#ffffff" },
  { id: "plaster", label: "Blush plaster", base: "#dfbdb3", ink: "#ffffff" },
]

export const hands: Hand[] = [
  { id: "pen", label: "Handwritten", sample: "Dear you," },
  { id: "script", label: "Cursive", sample: "Dear you," },
  { id: "typewriter", label: "Typewriter", sample: "Dear you," },
]

export function pick<T extends { id: string }>(list: T[], id: string): T {
  return list.find((item) => item.id === id) ?? list[0]
}

/** Longest letter that still reads well on the card. */
export const LETTER_MAX = 700
/** Stems drawn in one bouquet; the tag still counts them all. */
export const STEMS_MAX = 120
