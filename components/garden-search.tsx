"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ChevronLeft, ChevronRight, Flower2, X } from "lucide-react"

import { FlowerCard } from "@/components/flower-card"
import { categoryMeta, flowerCategories, searchFlowers } from "@/lib/flowers"
import type { Flower, FlowerCategory } from "@/lib/flowers"
import { getBed } from "@/lib/garden/layout"
import { gardenStore, useGarden } from "@/lib/garden/store"
import { cn } from "@/lib/utils"

type Category = FlowerCategory | "all"

const allCategories: Category[] = ["all", ...flowerCategories]

const PAGE_SIZE = 8
const PHONE_PAGE_SIZE = 4
const PHONE_QUERY = "(max-width: 639px)"

function subscribePhone(onChange: () => void) {
  const mq = window.matchMedia(PHONE_QUERY)
  mq.addEventListener("change", onChange)
  return () => mq.removeEventListener("change", onChange)
}

/** Phones show a single column, so fewer cards per page. */
function usePageSize() {
  const phone = React.useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false
  )
  return phone ? PHONE_PAGE_SIZE : PAGE_SIZE
}

/** The bed filter lives in the garden store, so the camera can follow it. */
function setCategory(category: Category) {
  gardenStore.set({ bed: category })
}

export function GardenSearch({ flowers }: { flowers: Flower[] }) {
  const [query, setQuery] = React.useState("")
  const category = useGarden((s) => s.bed)
  // The page resets to 1 whenever the query or the bed changes.
  const filterKey = `${query}|${category}`
  const [paging, setPaging] = React.useState({ key: filterKey, page: 1 })
  const page = paging.key === filterKey ? paging.page : 1
  const setPage = React.useCallback(
    (next: number) => setPaging({ key: filterKey, page: next }),
    [filterKey]
  )
  const reducedMotion = useReducedMotion()
  const pageSize = usePageSize()
  const top = React.useRef<HTMLDivElement>(null)

  // After paging from the bottom of a long list, bring the grid back up.
  const changePage = React.useCallback((next: number) => {
    setPage(next)
    const rect = top.current?.getBoundingClientRect()
    if (rect && rect.top < 0) {
      window.scrollBy({ top: rect.top - 96, behavior: reducedMotion ? "auto" : "smooth" })
    }
  }, [reducedMotion, setPage])

  const results = React.useMemo(
    () => searchFlowers(query, category, flowers),
    [query, category, flowers]
  )
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const paginatedFlowers = results.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="relative mx-auto w-full max-w-xl">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, color, meaning… (e.g. “red”, “I love you”, “gerbera”)"
            className="neu-inset h-12 w-full rounded-xl pr-10 pl-4 text-base outline-none sm:text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="neu-control absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2" aria-label="Garden beds">
          {allCategories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              title={
                item === "all"
                  ? "Crane over every bed"
                  : `Walk to the ${getBed(item)?.shotName.toLowerCase() ?? item}`
              }
              className={cn(
                "neu-control rounded-lg border px-3.5 py-1.5 text-xs font-medium capitalize",
                category === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "neu-raised-soft text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {item === "all" ? "All flowers" : item}
            </button>
          ))}
        </div>
      </div>

      <p
        ref={top}
        className="scroll-mt-24 text-center font-mono text-xs text-muted-foreground"
        aria-live="polite"
      >
        {results.length === 1
          ? "1 bloom found"
          : `${results.length} blooms found`}{" "}
        {category === "all"
          ? "in the garden"
          : `in the ${categoryMeta[category].label} bed`}
      </p>

      {results.length > 0 ? (
        <PaginatedGrid
          flowers={paginatedFlowers}
          page={currentPage}
          pageCount={pageCount}
          onPageChange={changePage}
          reducedMotion={Boolean(reducedMotion)}
        />
      ) : (
        <div className="neu-raised-soft flex flex-col items-center gap-3 rounded-2xl border-dashed px-6 py-16 text-center">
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

/** Page buttons around the current page: 1 … 4 5 6 … 15 */
function pageWindow(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }
  const start = Math.max(2, Math.min(page - 1, pageCount - 4))
  const end = Math.min(pageCount - 1, Math.max(page + 1, 5))
  const middle = Array.from({ length: end - start + 1 }, (_, index) => start + index)
  return [
    1,
    ...(start > 2 ? [null] : []),
    ...middle,
    ...(end < pageCount - 1 ? [null] : []),
    pageCount,
  ]
}

function PaginatedGrid({
  flowers,
  page,
  pageCount,
  onPageChange,
  reducedMotion,
}: {
  flowers: Flower[]
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  reducedMotion: boolean
}) {
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={page}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
        >
          {flowers.map((flower, index) => (
            <FlowerCard
              key={flower.slug}
              flower={flower}
              index={index}
            />
          ))}
        </motion.div>
      </AnimatePresence>
      {pageCount > 1 && (
        <nav
          className="flex w-full items-center justify-between gap-2 pt-2 lg:justify-center"
          aria-label="Garden pages"
        >
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="neu-control neu-raised-soft inline-flex min-w-0 flex-1 items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 sm:flex-none sm:px-3"
          >
            <ChevronLeft aria-hidden="true" className="size-3.5 sm:hidden" />
            <span className="hidden lg:inline">Previous</span>
            <span className="lg:hidden">Prev</span>
          </button>
          <div
            className="hidden items-center gap-1 lg:flex"
            aria-label={`Page ${page} of ${pageCount}`}
          >
            {pageWindow(page, pageCount).map((pageNumber, index) =>
              pageNumber === null ? (
                <span
                  key={`gap-${index}`}
                  aria-hidden="true"
                  className="w-5 text-center text-xs text-muted-foreground"
                >
                  …
                </span>
              ) : (
              <button
                key={pageNumber}
                type="button"
                onClick={() => onPageChange(pageNumber)}
                aria-current={pageNumber === page ? "page" : undefined}
                className={cn(
                  "neu-control size-9 rounded-lg border text-xs font-medium",
                  pageNumber === page
                    ? "border-primary bg-primary text-primary-foreground"
                    : "neu-raised-soft text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {pageNumber}
              </button>
              )
            )}
          </div>
          <span className="text-center text-xs font-medium text-muted-foreground lg:hidden">
            Page {page} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page === pageCount}
            className="neu-control neu-raised-soft inline-flex min-w-0 flex-1 items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 sm:flex-none sm:px-3"
          >
            <span className="lg:hidden">Next</span>
            <span className="hidden lg:inline">Next</span>
            <ChevronRight aria-hidden="true" className="size-3.5 sm:hidden" />
          </button>
        </nav>
      )}
    </>
  )
}
