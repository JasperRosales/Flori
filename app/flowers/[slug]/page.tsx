import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { FlowerDetail } from "@/components/flower-detail"
import { categoryMeta, flowerCategories, getAllSlugs, getFlower } from "@/lib/flowers"

type Params = { slug: string }

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { slug } = await params
  const flower = getFlower(slug)
  if (!flower) {
    return { title: "Flower not found" }
  }
  return {
    title: `${flower.name} — Flori`,
    description: `${flower.description} ${flower.meanings
      .slice(0, 2)
      .map((meaning) => meaning.detail)
      .join(" ")}`,
  }
}

export default async function FlowerPage({
  params,
}: {
  params: Promise<Params>
}) {
  const { slug } = await params
  const flower = getFlower(slug)
  if (!flower) {
    notFound()
  }

  const category = categoryMeta[flower.category]
  const categoryIndex = flowerCategories.indexOf(flower.category)

  return (
    <div>
      <FlowerDetail flower={flower} />
      <nav
        aria-label="Garden beds"
        className="mt-16 border-t border-border/60"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6">
          <p className="font-mono text-xs text-muted-foreground">
            {category.emoji} Garden bed: {category.label}
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            {flower.name} · {flower.bloomSeason.join(", ")}
          </p>
          <span className="font-mono text-xs text-muted-foreground">
            {categoryIndex + 1} / {flowerCategories.length}
          </span>
        </div>
      </nav>
    </div>
  )
}
