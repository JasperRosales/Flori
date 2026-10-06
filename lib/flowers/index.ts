import type { Flower, FlowerCategory } from "./types"
import { romanceFlowers } from "./blooms-romance"
import { springFlowers } from "./blooms-spring"
import { summerFlowers } from "./blooms-summer"
import { wildflowerBlooms } from "./blooms-wildflowers"
import { herbFoliageBlooms } from "./blooms-herbs-foliage"
import { exoticBlooms } from "./blooms-exotic"
import { autumnWinterBlooms } from "./blooms-autumn-winter"

export { flowerCategories } from "./types"
export type { Flower, FlowerCategory, Meaning, ColorMeaning, QuantityMeaning } from "./types"
export { numericLanguage, roseQuantityLanguage } from "./quantity"

export const flowers: Flower[] = [
  ...romanceFlowers,
  ...springFlowers,
  ...summerFlowers,
  ...wildflowerBlooms,
  ...herbFoliageBlooms,
  ...exoticBlooms,
  ...autumnWinterBlooms,
]

export const categoryMeta: Record<
  FlowerCategory,
  { label: string }
> = {
  romance: { label: "Romance" },
  spring: { label: "Spring" },
  summer: { label: "Summer" },
  wildflowers: { label: "Wildflowers" },
  "herbs & foliage": { label: "Herbs & Foliage" },
  exotic: { label: "Exotic" },
  "autumn & winter": { label: "Autumn & Winter" },
}

const flowerImageMap: Record<string, string> = {
  rose: "/rose.jpg",
  tulip: "/tulip.jpg",
  lily: "/lily.jpeg",
  "lily-of-the-valley": "/lily-of-the-valley.jpg",
  "gerbera-daisy": "/gerbera-daisy.jpg",
  carnation: "/carnation.jpg",
}

export function getFlowerImage(slug: string): string | undefined {
  return flowerImageMap[slug]
}

export function getFlower(slug: string): Flower | undefined {
  return flowers.find((flower) => flower.slug === slug)
}

export function getAllSlugs(): string[] {
  return flowers.map((flower) => flower.slug)
}

export function searchFlowers(
  query: string,
  category?: FlowerCategory | "all",
  source: Flower[] = flowers
): Flower[] {
  const term = query.trim().toLowerCase()
  const matches = source.filter((flower) => {
    if (category && category !== "all" && flower.category !== category) {
      return false
    }
    if (!term) {
      return true
    }
    const haystack = [
      flower.name,
      flower.scientificName,
      flower.family ?? "",
      flower.description,
      ...(flower.alsoKnownAs ?? []),
      ...flower.meanings.map((meaning) => `${meaning.term} ${meaning.detail}`),
      ...(flower.colorMeanings ?? []).map(
        (color) => `${color.color} ${color.meaning} ${color.detail}`
      ),
      ...(flower.quantityMeanings ?? []).map(
        (quantity) => `${quantity.count} ${quantity.meaning} ${quantity.detail}`
      ),
      flower.symbolism ?? "",
      flower.folklore ?? "",
    ]
      .join(" ")
      .toLowerCase()
    return haystack.includes(term)
  })
  return matches
}
