import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Hash } from "lucide-react"

import { numericLanguage, roseQuantityLanguage } from "@/lib/flowers"

export const metadata: Metadata = {
  title: "The Language of Numbers — Flori",
  description:
    "How many stems say what: the complete numeric language of flowers, from one rose to nine hundred and ninety-nine.",
}

function CountTable({
  title,
  emoji,
  rows,
  highlight,
}: {
  title: string
  emoji: string
  rows: typeof numericLanguage
  highlight?: string[]
}) {
  return (
    <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
      <h2 className="flex items-center gap-2 font-heading text-xl font-semibold tracking-tight">
        <span aria-hidden="true">{emoji}</span>
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {title === "The universal count"
          ? "How many stems you give changes what a bouquet says. This is the shared numeric language that applies across most flowers."
          : "Roses have the most detailed count of all — every number carries its own specific message."}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.count}
            className={`flex items-start gap-4 rounded-2xl border p-4 transition-shadow hover:shadow-md ${
              highlight?.includes(row.count)
                ? "border-primary/50 bg-primary/5"
                : "border-border bg-background"
            }`}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-bold text-secondary-foreground">
              {row.count}
            </span>
            <div>
              <p className="font-heading text-sm font-semibold">{row.meaning}</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/75">
                {row.detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function LanguageOfNumbersPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Back to the garden
      </Link>

      <header className="mt-8">
        <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground uppercase">
          Flori · floriography
        </p>
        <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl">
          The language of numbers
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/80">
          Color is only half the story. <strong>How many</strong> stems you give is a
          language of its own. Three gerberas whisper <em>“I love you”</em>; a dozen roses
          propose; twenty-four say <em>“I think of you every hour.”</em> Count carefully —
          the number never lies.
        </p>
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
          <Hash aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <p className="text-sm leading-relaxed text-foreground/80">
            <span className="font-medium text-foreground">Example:</span> a gerbera&apos;s
            meaning depends on both its color and its count —{" "}
            <span className="font-medium text-foreground">three red gerberas</span> say
            “deep love” <em>and</em> “I love you.” One alone says your heart was won at
            first sight. Visit any flower&apos;s page for its own count meanings.
          </p>
        </div>
      </header>

      <div className="mt-12 flex flex-col gap-8">
        <CountTable
          title="The universal count"
          emoji="🌼"
          rows={numericLanguage}
          highlight={["3"]}
        />
        <CountTable
          title="The rose count"
          emoji="🌹"
          rows={roseQuantityLanguage}
          highlight={["3", "12", "108"]}
        />
      </div>

      <p className="mt-12 rounded-3xl border border-dashed border-border bg-card/60 p-6 text-center text-sm leading-relaxed text-muted-foreground">
        Find the bloom for your message —{" "}
        <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">
          wander the garden
        </Link>
        .
      </p>
    </div>
  )
}
