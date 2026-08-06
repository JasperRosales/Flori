"use client"

import * as React from "react"
import { Flower2, Search, X } from "lucide-react"

import { FlowerCard } from "@/components/flower-card"
import { flowerCategories, searchFlowers } from "@/lib/flowers"
import type { Flower, FlowerCategory } from "@/lib/flowers"
import { cn } from "@/lib/utils"

type Category = FlowerCategory | "all"

const allCategories: Category[] = ["all", ...flowerCategories]

const INITIAL_VISIBLE = 12
const REVEAL_CHUNK = 12

function useLazyReveal(total: number) {
  const [prevTotal, setPrevTotal] = React.useState(total)
  const [visible, setVisible] = React.useState(INITIAL_VISIBLE)
  const sentinelRef = React.useRef<HTMLDivElement>(null)

  if (prevTotal !== total) {
    setPrevTotal(total)
    setVisible(INITIAL_VISIBLE)
  }

  React.useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || visible >= total) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible((value) => value + REVEAL_CHUNK)
        }
      },
      { rootMargin: "400px 0px" }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [visible, total])

  return { visible, sentinelRef }
}

export function GardenSearch({ flowers }: { flowers: Flower[] }) {
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<Category>("all")

  const results = React.useMemo(
    () => searchFlowers(query, category, flowers),
    [query, category, flowers]
  )

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="relative mx-auto w-full max-w-xl">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, color, meaning… (e.g. “red”, “I love you”, “gerbera”)"
            className="h-11 w-full rounded-full border border-border bg-card pr-10 pl-11 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {allCategories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-all",
                category === item
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {item === "all" ? "All flowers" : item}
            </button>
          ))}
        </div>
      </div>

      <p className="text-center font-mono text-xs text-muted-foreground" aria-live="polite">
        {results.length === 1
          ? "1 bloom found"
          : `${results.length} blooms found`}{" "}
        in the garden
      </p>

      {results.length > 0 ? (
        <LazyGrid flowers={results} />
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <Flower2 aria-hidden="true" className="size-8 text-muted-foreground" />
          <p className="font-heading text-lg font-semibold">No blooms match</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Nothing in the garden answers that query yet. Try a color, a feeling, or a
            flower&apos;s name.
          </p>
        </div>
      )}
    </div>
  )
}

function LazyGrid({ flowers }: { flowers: Flower[] }) {
  const { visible, sentinelRef } = useLazyReveal(flowers.length)

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {flowers.slice(0, visible).map((flower) => (
          <FlowerCard key={flower.slug} flower={flower} />
        ))}
      </div>
      {visible < flowers.length && (
        <div
          ref={sentinelRef}
          aria-hidden="true"
          className="h-px"
        />
      )}
    </>
  )
}
