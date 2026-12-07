import Link from "next/link"
import { Flower2 } from "lucide-react"

import { FlowerVisual } from "@/components/flower-visual"
import type { Flower } from "@/lib/flowers"
import { categoryMeta } from "@/lib/flowers"
import { imageCredits } from "@/lib/flowers/image-credits"
import { getBed } from "@/lib/garden/layout"

function SectionHeading({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <div className="mb-6">
      <h2 className="neu-3d-text font-heading text-2xl font-semibold tracking-tight">
        {title}
      </h2>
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
  const credit = imageCredits[flower.slug]
  const bed = getBed(flower.category)

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href={bed ? `/?bed=${bed.key}#garden` : "/#garden"}
        className="neu-control neu-raised-soft inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
      >
        Back to the {category.label} bed
      </Link>

      <header className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
        <FlowerVisual
          flower={flower}
          className="size-20 rounded-2xl sm:size-24"
          imageClassName="object-cover"
          priority
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="neu-3d-text font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              {flower.name}
            </h1>
            <span className="neu-raised-soft inline-flex rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground">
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
                className="neu-raised-soft rounded-full px-2.5 py-1 text-xs text-muted-foreground"
              >
                {season}
              </span>
            ))}
          </div>
        </div>
      </header>

      {credit && (
        <p className="mt-3 font-mono text-[0.65rem] text-muted-foreground">
          Photo:{" "}
          <a
            href={credit.source}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-2 hover:text-foreground hover:underline"
          >
            {credit.author}
          </a>{" "}
          · {credit.license} · Wikimedia Commons
        </p>
      )}

      <p className="mt-8 max-w-3xl text-base leading-relaxed text-foreground/85 sm:text-lg">
        {flower.description}
      </p>

      <Link
        href={`/bouquet?add=${flower.slug}`}
        className="neu-control neu-3d-button mt-6 inline-flex h-11 items-center gap-2 rounded-xl border-primary bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        <Flower2 aria-hidden="true" className="size-4" />
        Put it in a bouquet
      </Link>

      <section className="mt-12">
        <SectionHeading
          title="What it means"
          subtitle="The core messages this flower carries in the language of flowers."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {flower.meanings.map((meaning) => (
            <div
              key={meaning.term}
              className="neu-raised rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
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
              title="Meanings by color"
            subtitle="The same flower says different things in different hues — each color carries its own precise message."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {colors.map((color) => (
              <div
                key={color.color}
                className="neu-raised flex gap-4 rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
              >
                <span
                  className="neu-inset mt-1 size-7 shrink-0 rounded-full ring-1 ring-black/10"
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
              title="Meanings by count"
            subtitle="Numbers speak in this flower's language. Three gerberas say “I love you”; a dozen roses propose. Count carefully."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {quantities.map((quantity) => (
              <div
                key={quantity.count}
                className="neu-raised flex items-start gap-4 rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
              >
                <span className="neu-raised-soft flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-base font-bold text-secondary-foreground">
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
              className="neu-control neu-raised-soft inline-flex rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
            >
              See the full language of numbers
            </Link>
          </div>
        </section>
      )}

      {(flower.symbolism || flower.folklore) && (
        <section className="mt-12">
          <SectionHeading
              title="Symbolism & folklore"
            subtitle="The stories, myths, and cultural weight behind the bloom."
          />
          <div className="flex flex-col gap-4">
            {flower.symbolism && (
              <div className="neu-raised rounded-2xl p-6">
                <p className="font-heading text-sm font-semibold text-primary">
                  Symbolism
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  {flower.symbolism}
                </p>
              </div>
            )}
            {flower.folklore && (
              <div className="neu-raised rounded-2xl p-6">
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
        <div className="neu-raised-soft mt-12 flex gap-3 rounded-2xl border-destructive/30 bg-destructive/5 p-5">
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
