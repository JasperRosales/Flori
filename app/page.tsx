import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { GardenSearch } from "@/components/garden-search"
import { flowers } from "@/lib/flowers"
import { flowerCategories } from "@/lib/flowers"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <main className="flex-1">
        <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs font-medium tracking-[0.3em] text-primary uppercase">
              The language of flowers
            </p>
            <h1 className="neu-3d-text mt-4 font-heading text-5xl font-bold tracking-tight sm:text-7xl">
              Flori
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[0.8rem] leading-relaxed text-foreground/70 sm:text-sm">
              Every flower holds a message. Flori is the garden of those meanings —
              precise, descriptive, and complete. From the rose&apos;s romance to the
              gerbera&apos;s secret codes of <em>color</em> and <em>count</em>, find the
              perfect bloom and the story it tells.
            </p>

            <div className="mt-8 flex items-center justify-center gap-2">
              <a
                href="#garden"
                className="neu-control neu-3d-button inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl border-primary bg-primary px-2 text-[0.7rem] font-medium whitespace-nowrap text-primary-foreground hover:bg-primary/90 sm:h-11 sm:flex-none sm:gap-2 sm:px-5 sm:text-sm"
              >
                Explore the garden <ArrowRight aria-hidden="true" className="size-4" />
              </a>
              <Link
                href="/language-of-numbers"
                className="neu-control neu-3d-button neu-raised-soft inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-2 text-[0.7rem] font-medium whitespace-nowrap text-foreground hover:border-primary/40 hover:bg-muted sm:h-11 sm:flex-none sm:gap-2 sm:px-5 sm:text-sm"
              >
                The language of numbers
              </Link>
            </div>

            <p className="mt-6 font-mono text-xs text-muted-foreground">
              <span className="text-foreground">{flowers.length} blooms</span> ·{" "}
              {flowerCategories.length} garden beds · every meaning known
            </p>

            <div
              aria-hidden="true"
              className="neu-inset mx-auto mt-12 hidden h-2 w-24 rounded-full sm:block"
            />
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
