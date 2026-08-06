import Link from "next/link"

import type { Flower } from "@/lib/flowers"
import { categoryMeta } from "@/lib/flowers"
import { cn } from "@/lib/utils"

export function FlowerCard({ flower, className }: { flower: Flower; className?: string }) {
  const category = categoryMeta[flower.category]
  const headline = flower.meanings[0]
  const hasColors = (flower.colorMeanings?.length ?? 0) > 0
  const hasQuantities = (flower.quantityMeanings?.length ?? 0) > 0

  return (
    <Link
      href={`/flowers/${flower.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-secondary via-card to-accent/40 text-3xl ring-1 ring-border transition-transform duration-300 group-hover:scale-105">
          <span aria-hidden="true">{flower.emoji}</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[0.7rem] font-medium text-muted-foreground">
          <span aria-hidden="true">{category.emoji}</span>
          {category.label}
        </span>
      </div>

      <h3 className="mt-4 font-heading text-lg font-semibold leading-snug tracking-tight">
        {flower.name}
      </h3>
      <p className="font-mono text-xs text-muted-foreground italic">
        {flower.scientificName}
      </p>

      <p className="mt-3 text-sm leading-relaxed text-foreground/80 line-clamp-2">
        <span className="font-medium text-foreground">{headline.term}.</span>{" "}
        {headline.detail}
      </p>

      <div className="mt-auto flex items-center gap-2 pt-5">
        {hasColors && (
          <span className="flex items-center -space-x-1">
            {(flower.colorMeanings ?? []).slice(0, 4).map((color) => (
              <span
                key={color.color}
                title={`${color.color} — ${color.meaning}`}
                className="size-3.5 rounded-full ring-2 ring-card transition-transform group-hover:scale-110"
                style={{ backgroundColor: color.hex, borderColor: "transparent" }}
              />
            ))}
            {(flower.colorMeanings ?? []).length > 4 && (
              <span className="flex size-3.5 items-center justify-center rounded-full bg-muted text-[0.55rem] font-semibold text-muted-foreground ring-2 ring-card">
                +{(flower.colorMeanings ?? []).length - 4}
              </span>
            )}
            <span className="ml-2 text-[0.7rem] font-medium text-muted-foreground">
              color meanings
            </span>
          </span>
        )}
        {hasQuantities && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-secondary/60 px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">
            <span aria-hidden="true">🔢</span> count speaks
          </span>
        )}
      </div>
    </Link>
  )
}
