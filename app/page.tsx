import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"

import { GardenSearch } from "@/components/garden-search"
import { flowers } from "@/lib/flowers"
import { flowerCategories } from "@/lib/flowers"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <main className="flex-1">
        <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-10 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">
              The language of flowers
            </p>
            <h1 className="mt-4 font-heading text-5xl font-bold tracking-tight sm:text-7xl">
              Flori
              <span
                aria-hidden="true"
                className="mx-2 inline-block animate-[spin_0.5s_ease-in-out] text-4xl align-middle sm:text-6xl"
              >
                🌷
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-foreground/80 sm:text-lg">
              Every flower holds a message. Flori is the garden of those meanings —
              precise, descriptive, and complete. From the rose&apos;s romance to the
              gerbera&apos;s secret codes of <em>color</em> and <em>count</em>, find the
              perfect bloom and the story it tells.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#garden"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/85"
              >
                Explore the garden <ArrowRight aria-hidden="true" className="size-4" />
              </a>
              <Link
                href="/language-of-numbers"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-all hover:border-primary/40 hover:bg-muted"
              >
                <BookOpen aria-hidden="true" className="size-4 text-primary" />
                The language of numbers
              </Link>
            </div>

            <p className="mt-6 font-mono text-xs text-muted-foreground">
              <span className="text-foreground">{flowers.length} blooms</span> ·{" "}
              {flowerCategories.length} garden beds · every meaning known
            </p>

            <div
              aria-hidden="true"
              className="mt-12 flex select-none flex-wrap items-center justify-center gap-x-4 gap-y-2 text-3xl opacity-80"
            >
              <span>🌹</span>
              <span>🌸</span>
              <span>🌻</span>
              <span>🌺</span>
              <span>🪷</span>
              <span>💐</span>
              <span>🌼</span>
              <span>🌷</span>
              <span>🪻</span>
              <span>🍀</span>
              <span>🌿</span>
              <span>🦋</span>
            </div>
          </div>
        </section>

        <section id="garden" className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
          <div className="mb-8 flex flex-col items-center gap-2 text-center">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Wander the garden
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Search by name, color, or feeling. Every card opens into the full
              story — including each color&apos;s meaning and what the count of
              stems says.
            </p>
          </div>
          <GardenSearch flowers={flowers} />
        </section>
      </main>

      <footer className="mt-16 border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="font-mono text-xs text-muted-foreground">
            Flori · grown with care in the language of flowers
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            “Three gerberas — and a red one — says it all.” 💌
          </p>
        </div>
      </footer>
    </div>
  )
}
