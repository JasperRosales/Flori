import Link from "next/link"
import {
  ArrowLeft,
  BookOpen,
  Flower2,
  Hash,
  Info,
  Palette,
  Sparkles,
} from "lucide-react"

import type { Flower } from "@/lib/flowers"
import { categoryMeta } from "@/lib/flowers"

function SectionHeading({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode
  title: string
  subtitle?: string
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
          {icon}
        </span>
        <h2 className="font-heading text-2xl font-semibold tracking-tight">{title}</h2>
      </div>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {subtitle}
        </p>
      )}
    </div>
  )
}

export function FlowerDetail({ flower }: { flower: Flower }) {
  const category = categoryMeta[flower.category]
  const colors = flower.colorMeanings ?? []
  const quantities = flower.quantityMeanings ?? []

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Back to the garden
      </Link>

      <header className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-secondary via-card to-accent/40 text-5xl ring-1 ring-border sm:size-24 sm:text-6xl">
          <span aria-hidden="true">{flower.emoji}</span>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              {flower.name}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <span aria-hidden="true">{category.emoji}</span>
              {category.label}
            </span>
          </div>
          <p className="mt-1 font-mono text-sm text-muted-foreground italic">
            {flower.scientificName}
            {flower.family ? <span className="not-italic"> · {flower.family}</span> : null}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {flower.bloomSeason.map((season) => (
              <span
                key={season}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground"
              >
                🌱 {season}
              </span>
            ))}
          </div>
        </div>
      </header>

      <p className="mt-8 max-w-3xl text-base leading-relaxed text-foreground/85 sm:text-lg">
        {flower.description}
      </p>

      <section className="mt-12">
        <SectionHeading
          icon={<Flower2 aria-hidden="true" className="size-4" />}
          title="What it means"
          subtitle="The core messages this flower carries in the language of flowers."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {flower.meanings.map((meaning) => (
            <div
              key={meaning.term}
              className="rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
            >
              <p className="font-heading text-sm font-semibold text-primary">
                {meaning.term}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                {meaning.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {colors.length > 0 && (
        <section className="mt-12">
          <SectionHeading
            icon={<Palette aria-hidden="true" className="size-4" />}
            title="Meanings by color"
            subtitle="The same flower says different things in different hues — each color carries its own precise message."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {colors.map((color) => (
              <div
                key={color.color}
                className="flex gap-4 rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
              >
                <span
                  className="mt-1 size-7 shrink-0 rounded-full shadow-inner ring-1 ring-black/10"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                <div>
                  <p className="font-heading text-sm font-semibold">
                    {color.color}
                    <span className="ml-2 font-normal text-muted-foreground">
                      — {color.meaning}
                    </span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                    {color.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {quantities.length > 0 && (
        <section className="mt-12">
          <SectionHeading
            icon={<Hash aria-hidden="true" className="size-4" />}
            title="Meanings by count"
            subtitle="Numbers speak in this flower's language. Three gerberas say “I love you”; a dozen roses propose. Count carefully."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {quantities.map((quantity) => (
              <div
                key={quantity.count}
                className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-base font-bold text-secondary-foreground">
                  {quantity.count}
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold">{quantity.meaning}</p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/75">
                    {quantity.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <Link
              href="/language-of-numbers"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <BookOpen aria-hidden="true" className="size-3.5" />
              See the full language of numbers
            </Link>
          </div>
        </section>
      )}

      {(flower.symbolism || flower.folklore) && (
        <section className="mt-12">
          <SectionHeading
            icon={<Sparkles aria-hidden="true" className="size-4" />}
            title="Symbolism & folklore"
            subtitle="The stories, myths, and cultural weight behind the bloom."
          />
          <div className="flex flex-col gap-4">
            {flower.symbolism && (
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="font-heading text-sm font-semibold text-primary">
                  Symbolism
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  {flower.symbolism}
                </p>
              </div>
            )}
            {flower.folklore && (
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="font-heading text-sm font-semibold text-primary">Folklore</p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  {flower.folklore}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {flower.caution && (
        <div className="mt-12 flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div>
            <p className="font-heading text-sm font-semibold text-destructive">
              Gardener&apos;s caution
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/80">
              {flower.caution}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
