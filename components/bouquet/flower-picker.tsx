"use client"

import Image from "next/image"
import { Plus, Search } from "lucide-react"
import * as React from "react"

import {
  categoryMeta,
  flowerCategories,
  flowers,
  getFlowerImage,
  searchFlowers,
  type FlowerCategory,
} from "@/lib/flowers"
import { STEMS_MAX } from "@/lib/bouquet/options"
import { totalStems, type Action, type BouquetItem } from "@/lib/bouquet/state"
import { cn } from "@/lib/utils"

const chip =
  "neu-control shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

export function FlowerPicker({
  items,
  dispatch,
}: {
  items: BouquetItem[]
  dispatch: React.Dispatch<Action>
}) {
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<FlowerCategory | "all">("all")
  const results = React.useMemo(() => searchFlowers(query, category, flowers), [query, category])
  const full = totalStems(items) >= STEMS_MAX

  const counts = new Map<string, number>()
  for (const item of items) counts.set(item.slug, (counts.get(item.slug) ?? 0) + item.count)

  return (
    <div>
      <label className="neu-inset flex items-center gap-2 rounded-xl px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <span className="sr-only">Search flowers</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rose, tulip, “gratitude”…"
          className="h-11 w-full min-w-0 bg-transparent text-base outline-none sm:text-sm placeholder:text-muted-foreground"
        />
      </label>

      <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Garden beds">
        {(["all", ...flowerCategories] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={category === key}
            onClick={() => setCategory(key)}
            className={cn(
              chip,
              category === key
                ? "border-primary bg-primary text-primary-foreground"
                : "neu-raised-soft text-muted-foreground hover:text-foreground"
            )}
          >
            {key === "all" ? "Every bed" : categoryMeta[key].label}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <p className="neu-inset mt-3 rounded-2xl p-6 text-center text-sm text-muted-foreground">
          No flower matches “{query}”. Try a feeling, like “hope”, or clear the search.
        </p>
      ) : (
        <ul className="neu-inset mt-3 grid max-h-[26rem] grid-cols-1 gap-2 overflow-y-auto rounded-2xl p-2 sm:grid-cols-2">
          {results.map((flower) => {
            const inBouquet = counts.get(flower.slug) ?? 0
            return (
              <li key={flower.slug}>
                <button
                  type="button"
                  disabled={full}
                  onClick={() => dispatch({ type: "add", slug: flower.slug })}
                  aria-label={`Add ${flower.name}: ${flower.meanings[0]?.term ?? ""}`}
                  className="group flex w-full items-center gap-3 rounded-xl border border-transparent bg-card/70 p-2 text-left transition-colors hover:border-primary/40 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                >
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={getFlowerImage(flower.slug)}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-heading text-sm font-semibold">{flower.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {flower.meanings[0]?.term}
                    </span>
                  </span>
                  {inBouquet > 0 ? (
                    <span className="rounded-full bg-primary px-2 py-0.5 font-heading text-xs font-semibold text-primary-foreground">
                      {inBouquet}
                    </span>
                  ) : (
                    <Plus aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {full && (
        <p className="mt-2 text-xs text-muted-foreground" role="status">
          That’s {STEMS_MAX} stems, as many as one bouquet holds.
        </p>
      )}
    </div>
  )
}
