import { getFlower, numericLanguage, type Flower } from "@/lib/flowers"
import { specs, type Kind } from "@/lib/flowers/looks"

/** A colour a flower can be picked in, with what that colour says. */
export type Tone = { name?: string; hex: string; meaning?: string }

const leafy: Kind[] = ["herb", "fern", "cover", "tuft"]
/** Stems that dress a bouquet rather than count as its flowers. */
const greenery: Kind[] = [...leafy, "sapling", "shrub"]

export function tonesOf(flower: Flower): Tone[] {
  if (flower.colorMeanings?.length) {
    return flower.colorMeanings.map((c) => ({ name: c.color, hex: c.hex, meaning: c.meaning }))
  }
  const spec = specs[flower.slug] ?? { kind: "disc" }
  if (spec.colors?.length) return spec.colors.map((hex) => ({ hex }))
  if (leafy.includes(spec.kind) || spec.kind === "sapling") {
    return [{ hex: spec.green ?? "#5d7d52" }]
  }
  return [{ hex: "#f4978e" }]
}

export function toneOf(flower: Flower, tone: number): Tone {
  const tones = tonesOf(flower)
  return tones[Math.min(tone, tones.length - 1)] ?? tones[0]
}

/** "Red rose", or just "Eucalyptus" when the colour has no name. */
export function stemLabel(flower: Flower, tone: Tone) {
  if (!tone.name) return flower.name
  // "Purple / violet" reads as "Purple".
  const colour = tone.name.split("/")[0].trim()
  if (flower.name.toLowerCase().startsWith(colour.toLowerCase())) return flower.name
  // One-word names read as common nouns ("Red rose"); longer ones keep
  // their capitals ("White Queen Anne's Lace").
  const name = flower.name.includes(" ") ? flower.name : flower.name.toLowerCase()
  return `${colour} ${name}`
}

export type TagLine = { label: string; meaning: string }

export type Tag = { lines: TagLine[]; more: number; count?: TagLine }

const TAG_LINES = 5

/**
 * What the bouquet says, for the tag tied to the ribbon: each stem's
 * meaning, then what the number of stems means when that number has one.
 */
export function readTag(items: { slug: string; tone: number; count: number; primary?: boolean }[]): Tag {
  const lines: TagLine[] = []
  // The primary flowers lead the tag.
  for (const item of [...items].sort((a, b) => Number(!!b.primary) - Number(!!a.primary))) {
    const flower = getFlower(item.slug)
    if (!flower) continue
    const tone = toneOf(flower, item.tone)
    lines.push({
      label: stemLabel(flower, tone),
      meaning: tone.meaning ?? flower.meanings[0]?.term ?? "",
    })
  }

  // The count is read from the flowers, not the foliage and fillers.
  const blooms = items.filter((item) => !greenery.includes(specs[item.slug]?.kind ?? "disc"))
  const total = blooms.reduce((sum, item) => sum + item.count, 0)
  const kinds = new Set(blooms.map((item) => item.slug))
  const only = kinds.size === 1 ? getFlower(blooms[0].slug) : undefined
  const counts = only?.quantityMeanings?.length ? only.quantityMeanings : numericLanguage
  const match = total ? counts.find((row) => row.count === String(total)) : undefined
  const count = match
    ? { label: `${total} ${total === 1 ? "flower" : "flowers"}`, meaning: match.meaning }
    : undefined

  return { lines: lines.slice(0, TAG_LINES), more: Math.max(0, lines.length - TAG_LINES), count }
}

/** How a stem is drawn: its head shape, size and colours. */
export type Look = {
  kind: Kind
  color: string
  center?: string
  green?: string
  size: number
  slug: string
}

export function lookOf(slug: string, tone: number): Look | null {
  const flower = getFlower(slug)
  if (!flower) return null
  const spec = specs[slug] ?? { kind: "disc" as Kind }
  return {
    kind: spec.kind,
    color: toneOf(flower, tone).hex,
    center: spec.center,
    green: spec.green,
    size: spec.size ?? 1,
    slug,
  }
}
