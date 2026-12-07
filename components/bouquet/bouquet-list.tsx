"use client"

import Image from "next/image"
import { Minus, Plus, Shuffle, Star, X } from "lucide-react"
import * as React from "react"

import { getFlower, getFlowerImage } from "@/lib/flowers"
import { readTag, stemLabel, toneOf, tonesOf } from "@/lib/bouquet/meanings"
import { STEMS_MAX } from "@/lib/bouquet/options"
import { totalStems, type Action, type BouquetItem } from "@/lib/bouquet/state"
import { cn } from "@/lib/utils"

const round =
  "neu-control neu-raised-soft inline-flex size-8 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-40"

export function BouquetList({
  items,
  dispatch,
}: {
  items: BouquetItem[]
  dispatch: React.Dispatch<Action>
}) {
  const total = totalStems(items)
  const count = readTag(items).count
  const starred = items.filter((item) => item.primary).length

  if (!items.length) {
    return (
      <p className="mt-6 rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
        Your bouquet is empty. Tap a flower above to add a stem.
      </p>
    )
  }

  return (
    <div className="mt-6">
      <h3 className="font-heading text-base font-semibold">In your bouquet</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {!starred
          ? "Every flower is the same size. Star one or more to make them the primary flowers, drawn biggest."
          : starred === items.length
            ? "Every flower is starred, so they're all the same size. Unstar some to make them smaller."
            : "Starred flowers are the primary ones: biggest, and in the middle. The rest sit smaller around them."}
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {items.map((item, index) => {
          const flower = getFlower(item.slug)
          if (!flower) return null
          const tones = tonesOf(flower)
          const tone = toneOf(flower, item.tone)
          const label = stemLabel(flower, tone)
          return (
            <li
              key={`${item.slug}-${item.tone}-${index}`}
              className={cn("neu-raised-soft rounded-2xl p-3", item.primary && "ring-2 ring-accent/70")}
            >
              <div className="flex items-start gap-3">
                <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image src={getFlowerImage(flower.slug)} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-sm font-semibold">
                    {label}
                    {item.primary ? (
                      <span className="ml-2 inline-block rounded-full bg-accent/20 px-2 py-0.5 align-middle font-sans text-[0.65rem] font-semibold tracking-wide text-foreground/80 uppercase">
                        Primary
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {tone.meaning ?? flower.meanings[0]?.term}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={!!item.primary}
                  onClick={() => dispatch({ type: "primary", index, primary: !item.primary })}
                  aria-label={`Primary flower: ${label}`}
                  title={item.primary ? "Primary: drawn biggest. Tap to make it the same size as the rest." : "Make it a primary flower, drawn biggest"}
                  className={cn(
                    "inline-flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    item.primary ? "text-accent" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Star aria-hidden="true" className="size-4" fill={item.primary ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: "remove", index })}
                  aria-label={`Take the ${label} out`}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                {tones.length > 1 ? (
                  <div role="radiogroup" aria-label={`${flower.name} colour`} className="flex flex-wrap gap-1.5">
                    {tones.map((t, i) => (
                      <button
                        key={`${t.hex}-${i}`}
                        type="button"
                        role="radio"
                        aria-checked={item.tone === i}
                        title={t.name ? `${t.name}: ${t.meaning}` : undefined}
                        aria-label={t.name ? `${t.name}, ${t.meaning}` : `Colour ${i + 1}`}
                        onClick={() => dispatch({ type: "tone", index, tone: i })}
                        className={cn(
                          "size-7 rounded-full border-2 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.18)] transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
                          item.tone === i ? "scale-110 border-foreground" : "border-card hover:scale-105"
                        )}
                        style={{ backgroundColor: t.hex }}
                      />
                    ))}
                  </div>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2" role="group" aria-label={`${label} stems`}>
                  <button
                    type="button"
                    className={round}
                    disabled={item.count <= 1}
                    onClick={() => dispatch({ type: "count", index, count: item.count - 1 })}
                    aria-label={`One less ${label}`}
                  >
                    <Minus aria-hidden="true" className="size-3.5" />
                  </button>
                  <span className="w-7 text-center font-heading text-sm font-semibold tabular-nums" aria-live="polite">
                    {item.count}
                  </span>
                  <button
                    type="button"
                    className={round}
                    disabled={total >= STEMS_MAX}
                    onClick={() => dispatch({ type: "count", index, count: item.count + 1 })}
                    aria-label={`One more ${label}`}
                  >
                    <Plus aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
        <p className="text-sm text-foreground/80">
          {total} {total === 1 ? "stem" : "stems"} in all.
          {count ? (
            <>
              {" "}
              <span className="font-semibold text-foreground">{count.label}:</span> {count.meaning}
            </>
          ) : null}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: "set", patch: { seed: Math.floor(Math.random() * 1e6) } })}
            className="neu-control neu-raised-soft inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Shuffle aria-hidden="true" className="size-3.5" />
            Rearrange
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: "clear" })}
            className="neu-control neu-raised-soft inline-flex h-9 items-center rounded-xl px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Remove all
          </button>
        </div>
      </div>
    </div>
  )
}
