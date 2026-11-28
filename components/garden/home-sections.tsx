"use client"

import Link from "next/link"
import { ArrowRight, Move3d } from "lucide-react"

import { GardenSearch } from "@/components/garden-search"
import { ShotSection } from "@/components/garden/shot-section"
import {
  flowerCategories,
  flowers,
  numericLanguage,
  roseQuantityLanguage,
} from "@/lib/flowers"
import { gardenStore, useGarden, type CountList } from "@/lib/garden/store"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* CAM 1 · Garden gate                                                  */
/* ------------------------------------------------------------------ */

export function Hero() {
  return (
    <ShotSection
      id="home"
      wide
      panelClassName="garden-panel-bare"
    >
      <p className="font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">
        The language of flowers
      </p>
      <h1
        id="home-title"
        className="neu-3d-text mt-4 font-heading text-6xl font-bold tracking-tight sm:text-7xl lg:text-8xl"
      >
        Flori
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/80 sm:text-base">
        Every flower holds a message. Flori is the garden of those meanings —
        precise, descriptive, and complete. From the rose&apos;s romance to the
        gerbera&apos;s secret codes of <em>color</em> and <em>count</em>, find the
        perfect bloom and the story it tells.
      </p>

      <div className="mt-8 flex items-center gap-2 sm:flex-wrap">
        <a
          href="#garden"
          className="neu-control neu-3d-button inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl border-primary bg-primary px-3 text-xs font-medium whitespace-nowrap sm:flex-none sm:gap-2 sm:px-5 sm:text-sm text-primary-foreground hover:bg-primary/90"
        >
          <span className="sm:hidden">Explore garden</span>
          <span className="hidden sm:inline">Explore the garden</span>
          <ArrowRight aria-hidden="true" className="size-4 max-[359px]:hidden" />
        </a>
        <a
          href="#numbers"
          className="neu-control neu-3d-button neu-raised-soft inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-xs font-medium whitespace-nowrap sm:flex-none sm:px-5 sm:text-sm text-foreground hover:border-primary/40 hover:bg-muted"
        >
          <span className="sm:hidden">Language of numbers</span>
          <span className="hidden sm:inline">The language of numbers</span>
        </a>
      </div>

      <p className="mt-6 font-mono text-xs text-muted-foreground">
        <span className="text-foreground">{flowers.length} blooms</span> ·{" "}
        {flowerCategories.length} garden beds · every meaning known
      </p>

      <p className="mt-5 flex max-w-md items-start gap-2 border-t border-border/70 pt-4 text-sm text-muted-foreground">
        <Move3d aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>
          Scroll to walk through the gate. Every bed has its own camera, and{" "}
          <kbd className="rounded border border-border bg-muted px-1 font-mono text-xs">F</kbd>{" "}
          lets you look around freely.
        </span>
      </p>
    </ShotSection>
  )
}

/* ------------------------------------------------------------------ */
/* CAM 2–9 · The beds                                                   */
/* ------------------------------------------------------------------ */

export function GardenSection() {
  return (
    <ShotSection id="garden" wide>
      <div className="flex flex-col gap-2">
        <h2
          id="garden-title"
          className="neu-3d-text font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Wander the garden
        </h2>
        <p className="text-sm text-muted-foreground">
          Search by name, color, or feeling. Pick a bed and the camera walks you
          to it. Every card opens into the full story — including each
          color&apos;s meaning and what the count of stems says.
        </p>
      </div>
      <div className="mt-6">
        <GardenSearch flowers={flowers} />
      </div>
    </ShotSection>
  )
}

/* ------------------------------------------------------------------ */
/* CAM 0 · Bench and bouquet                                            */
/* ------------------------------------------------------------------ */

const lists: Record<CountList, { label: string; rows: typeof numericLanguage }> = {
  universal: { label: "Any flower", rows: numericLanguage },
  rose: { label: "Roses", rows: roseQuantityLanguage },
}

const VASE = 60

export function NumbersSection() {
  const countList = useGarden((s) => s.countList)
  const count = useGarden((s) => s.count)
  const rows = lists[countList].rows
  const row = rows.find((r) => r.count === count) ?? rows[0]
  const n = parseInt(row.count, 10)

  const pickList = (list: CountList) => {
    const next = lists[list].rows
    const keep = next.some((r) => r.count === count)
    gardenStore.set({ countList: list, count: keep ? count : next[0].count })
  }

  return (
    <ShotSection id="numbers">
      <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">
        Flori · floriography
      </p>
      <h2
        id="numbers-title"
        className="neu-3d-text mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        The language of numbers
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-foreground/80">
        Color is only half the story. <strong>How many</strong> stems you give is a
        language of its own. Pick a count and the bouquet on the bench changes to
        match.
      </p>

      <div role="tablist" aria-label="Count list" className="neu-inset mt-5 inline-flex rounded-xl p-1">
        {(Object.keys(lists) as CountList[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={countList === key}
            onClick={() => pickList(key)}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors",
              countList === key
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {lists[key].label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Stem counts">
        {rows.map((r) => (
          <button
            key={r.count}
            type="button"
            onClick={() => gardenStore.set({ count: r.count })}
            aria-pressed={r.count === row.count}
            className={cn(
              "neu-control min-w-9 rounded-lg border px-2 py-1.5 font-mono text-xs font-medium",
              r.count === row.count
                ? "border-primary bg-primary text-primary-foreground"
                : "neu-raised-soft text-muted-foreground hover:border-primary/40 hover:text-foreground"
            )}
          >
            {r.count}
          </button>
        ))}
      </div>

      <div
        key={`${countList}-${row.count}`}
        aria-live="polite"
        className="neu-raised-soft mt-5 flex animate-cut items-start gap-4 rounded-2xl p-4"
      >
        <span className="neu-raised-soft flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-base font-bold text-secondary-foreground">
          {row.count}
        </span>
        <div>
          <p className="font-heading text-base font-semibold">{row.meaning}</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/75">{row.detail}</p>
          {n > VASE && (
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              The vase holds {VASE} — picture {n - VASE} more.
            </p>
          )}
        </div>
      </div>

      <Link
        href="/language-of-numbers"
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        Read every count <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </ShotSection>
  )
}

export function GardenFooter() {
  return (
    <footer className="garden-footer pointer-events-auto relative">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 pt-8 pb-24 text-center sm:flex-row sm:px-6 sm:text-left lg:pb-24">
        <p className="font-mono text-xs text-muted-foreground">
          Flori · grown with care in the language of flowers
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          “Three gerberas — and a red one — says it all.” 💌
        </p>
      </div>
    </footer>
  )
}
