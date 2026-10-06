"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"

import { FlowerVisual } from "@/components/flower-visual"
import type { Flower } from "@/lib/flowers"
import { categoryMeta } from "@/lib/flowers"
import { cn } from "@/lib/utils"

export function FlowerCard({
  flower,
  className,
  index = 0,
}: {
  flower: Flower
  className?: string
  index?: number
}) {
  const category = categoryMeta[flower.category]
  const headline = flower.meanings[0]
  const hasColors = (flower.colorMeanings?.length ?? 0) > 0
  const hasQuantities = (flower.quantityMeanings?.length ?? 0) > 0
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: reducedMotion ? 0 : Math.min(index * 0.035, 0.3) }}
      className={className}
    >
      <Link
        href={`/flowers/${flower.slug}`}
        className={cn(
          "neu-raised group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <FlowerVisual
            flower={flower}
            className="size-14 rounded-2xl transition-transform duration-300 group-hover:scale-105"
            priority={index < 2}
          />
          <span className="neu-raised-soft inline-flex rounded-full px-2.5 py-1 text-[0.7rem] font-medium text-muted-foreground">
            {category.label}
          </span>
        </div>

        <h3 className="neu-3d-text mt-4 font-heading text-lg font-semibold leading-snug tracking-tight">
          {flower.name}
        </h3>
        <p className="font-mono text-xs text-muted-foreground italic">
          {flower.scientificName}
        </p>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-foreground/80">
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
            <span className="neu-raised-soft ml-auto inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[0.58rem] leading-none font-medium whitespace-nowrap text-secondary-foreground">
              <span aria-hidden="true">#</span> count speaks
            </span>
          )}
        </div>
      </Link>
    </motion.div>
  )
}
