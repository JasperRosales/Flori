export type Meaning = {
  term: string
  detail: string
}

export type ColorMeaning = {
  color: string
  hex: string
  meaning: string
  detail: string
}

export type QuantityMeaning = {
  count: string
  meaning: string
  detail: string
}

export const flowerCategories = [
  "romance",
  "spring",
  "summer",
  "wildflowers",
  "herbs & foliage",
  "exotic",
  "autumn & winter",
] as const

export type FlowerCategory = (typeof flowerCategories)[number]

export type Flower = {
  slug: string
  name: string
  scientificName: string
  family?: string
  alsoKnownAs?: string[]
  emoji: string
  category: FlowerCategory
  bloomSeason: string[]
  description: string
  meanings: Meaning[]
  colorMeanings?: ColorMeaning[]
  quantityMeanings?: QuantityMeaning[]
  symbolism?: string
  folklore?: string
  caution?: string
}
