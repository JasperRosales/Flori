import type { Metadata } from "next"
import { notFound } from "next/navigation"

import Link from "next/link"

import { FlowerDetail } from "@/components/flower-detail"
import { getBed } from "@/lib/garden/layout"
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
        className="neu-inset mt-16 border-t border-border/60"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6">
          <Link
            href={`/?bed=${getBed(flower.category)?.key ?? ""}#garden`}
            className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Garden bed: {category.label}
          </Link>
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
