import { getFlower } from "@/lib/flowers"
import { tonesOf } from "./meanings"
import {
  LETTER_MAX,
  STEMS_MAX,
  hands,
  ribbons,
  tables,
  wraps,
  type HandId,
  type RibbonId,
  type TableId,
  type WrapId,
} from "./options"

/** One kind of stem in the bouquet: a flower in one colour, n times. */
export type BouquetItem = {
  slug: string
  /** Index into the flower's tones (lib/bouquet/meanings.ts). */
  tone: number
  count: number
  /** Drawn biggest, in the middle. With no primaries, all are one size. */
  primary?: boolean
}

export type Bouquet = {
  items: BouquetItem[]
  wrap: WrapId
  ribbon: RibbonId
  table: TableId
  hand: HandId
  /** First line of the letter, e.g. "My dearest Ana,". */
  opening: string
  letter: string
  signoff: string
  from: string
  /** Re-rolled by "Rearrange" to shuffle the stems. */
  seed: number
}

export const emptyBouquet: Bouquet = {
  items: [],
  wrap: "kraft",
  ribbon: "crimson",
  table: "linen",
  hand: "pen",
  opening: "",
  letter: "",
  signoff: "With love,",
  from: "",
  seed: 1,
}

export const starterBouquet: Bouquet = {
  ...emptyBouquet,
  items: [
    { slug: "rose", tone: 0, count: 3, primary: true },
    { slug: "baby-s-breath", tone: 0, count: 2 },
    { slug: "eucalyptus", tone: 0, count: 2 },
  ],
}

export type Action =
  | { type: "add"; slug: string; tone?: number }
  | { type: "count"; index: number; count: number }
  | { type: "tone"; index: number; tone: number }
  | { type: "primary"; index: number; primary: boolean }
  | { type: "remove"; index: number }
  | { type: "clear" }
  | { type: "set"; patch: Partial<Omit<Bouquet, "items">> }
  | { type: "load"; bouquet: Bouquet }

export function totalStems(items: BouquetItem[]) {
  return items.reduce((sum, item) => sum + item.count, 0)
}

const clampCount = (items: BouquetItem[], index: number, count: number) => {
  const others = totalStems(items) - items[index].count
  return Math.max(1, Math.min(count, STEMS_MAX - others))
}

export function reduce(state: Bouquet, action: Action): Bouquet {
  switch (action.type) {
    case "add": {
      if (totalStems(state.items) >= STEMS_MAX) return state
      const tone = action.tone ?? 0
      const at = state.items.findIndex((i) => i.slug === action.slug && i.tone === tone)
      if (at >= 0) {
        const items = [...state.items]
        items[at] = { ...items[at], count: items[at].count + 1 }
        return { ...state, items }
      }
      return { ...state, items: [...state.items, { slug: action.slug, tone, count: 1 }] }
    }
    case "count": {
      const items = [...state.items]
      items[action.index] = {
        ...items[action.index],
        count: clampCount(items, action.index, action.count),
      }
      return { ...state, items }
    }
    case "tone": {
      const items = [...state.items]
      items[action.index] = { ...items[action.index], tone: action.tone }
      return { ...state, items }
    }
    case "primary": {
      const items = [...state.items]
      items[action.index] = { ...items[action.index], primary: action.primary }
      return { ...state, items }
    }
    case "remove":
      return { ...state, items: state.items.filter((_, i) => i !== action.index) }
    case "clear":
      return { ...state, items: [] }
    case "set":
      return { ...state, ...action.patch }
    case "load":
      return action.bouquet
  }
}

const STORAGE_KEY = "flori-bouquet"

const oneOf = <T extends string>(list: { id: T }[], value: unknown, fallback: T): T =>
  list.some((item) => item.id === value) ? (value as T) : fallback

const text = (value: unknown, max: number, fallback = "") =>
  typeof value === "string" ? value.slice(0, max) : fallback

/** Reads a saved draft, dropping anything that no longer fits. */
export function loadDraft(): Bouquet | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<Bouquet>
    const items = (Array.isArray(data.items) ? data.items : [])
      .filter((item) => item && getFlower(item.slug))
      .map((item) => ({
        slug: item.slug,
        tone: Math.min(Math.max(0, Math.floor(Number(item.tone) || 0)), tonesOf(getFlower(item.slug)!).length - 1),
        count: Math.min(Math.max(1, Math.floor(Number(item.count) || 1)), STEMS_MAX),
        primary: item.primary === true,
      }))
    return {
      items,
      wrap: oneOf(wraps, data.wrap, emptyBouquet.wrap),
      ribbon: oneOf(ribbons, data.ribbon, emptyBouquet.ribbon),
      table: oneOf(tables, data.table, emptyBouquet.table),
      hand: oneOf(hands, data.hand, emptyBouquet.hand),
      opening: text(data.opening, 60),
      letter: text(data.letter, LETTER_MAX),
      signoff: text(data.signoff, 40, emptyBouquet.signoff),
      from: text(data.from, 40),
      seed: Number.isFinite(data.seed) ? Number(data.seed) : 1,
    }
  } catch {
    return null
  }
}

export function saveDraft(bouquet: Bouquet) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bouquet))
  } catch {
    // Private mode or a full disk: the draft just isn't kept.
  }
}
