"use client"

import Link from "next/link"
import * as React from "react"

import { getFlower } from "@/lib/flowers"
import type { Fonts } from "@/lib/bouquet/draw/scene"
import { tonesOf } from "@/lib/bouquet/meanings"
import {
  emptyBouquet,
  loadDraft,
  reduce,
  saveDraft,
  starterBouquet,
  type Action,
  type Bouquet,
} from "@/lib/bouquet/state"
import { BouquetList } from "./bouquet-list"
import { FlowerPicker } from "./flower-picker"
import { LetterForm } from "./letter-form"
import { Preview } from "./preview"
import { WrapOptions } from "./wrap-options"

function Step({
  n,
  title,
  hint,
  children,
}: {
  n: number
  title: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={`step-${n}`} className="neu-raised rounded-3xl p-5 sm:p-7">
      <div className="flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="neu-raised-soft flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary font-heading text-sm font-bold text-secondary-foreground"
        >
          {n}
        </span>
        <div>
          <h2 id={`step-${n}`} className="neu-3d-text font-heading text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{hint}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

export function BouquetMaker({ fonts }: { fonts: Fonts }) {
  // Ready once the saved draft is in, so the empty start never overwrites it.
  const [{ bouquet, ready }, dispatch] = React.useReducer(
    (state: { bouquet: Bouquet; ready: boolean }, action: Action) => ({
      bouquet: reduce(state.bouquet, action),
      ready: state.ready || action.type === "load",
    }),
    { bouquet: emptyBouquet, ready: false }
  )

  // Pick up the saved draft, then any flower sent here from its own page.
  React.useEffect(() => {
    const draft = loadDraft()
    dispatch({ type: "load", bouquet: draft ?? starterBouquet })
    const params = new URLSearchParams(window.location.search)
    const add = params.get("add")
    const flower = add ? getFlower(add) : undefined
    if (flower) {
      const tone = Math.min(Math.max(0, Number(params.get("tone")) || 0), tonesOf(flower).length - 1)
      dispatch({ type: "add", slug: flower.slug, tone })
      window.history.replaceState(null, "", window.location.pathname)
    }
  }, [])

  React.useEffect(() => {
    if (ready) saveDraft(bouquet)
  }, [bouquet, ready])

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-28 sm:px-6 lg:pb-8">
      <Link
        href="/#garden"
        className="neu-control neu-raised-soft inline-flex rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
      >
        Back to the garden
      </Link>

      <header className="mt-8 max-w-2xl">
        <h1 className="neu-3d-text font-heading text-4xl font-bold tracking-tight sm:text-5xl">
          Make a bouquet
        </h1>
        <p className="mt-4 text-base leading-relaxed text-foreground/80">
          Choose flowers for what they mean, wrap them, and write a letter to go with them.
          Flori lays it all out on a table and saves it as a picture you can send or print.
          A tag on the ribbon tells them what each flower says.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start">
        <div className="order-2 flex min-w-0 flex-col gap-8 lg:order-1">
          <Step n={1} title="Choose your flowers" hint="Search by name or by what you want to say, like “love” or “sorry”.">
            <FlowerPicker items={bouquet.items} dispatch={dispatch} />
            <BouquetList items={bouquet.items} dispatch={dispatch} />
          </Step>
          <Step n={2} title="Wrap it" hint="Paper, ribbon and the table it lies on.">
            <WrapOptions bouquet={bouquet} dispatch={dispatch} />
          </Step>
          <Step n={3} title="Write a letter" hint="Leave it blank to send the flowers on their own.">
            <LetterForm bouquet={bouquet} dispatch={dispatch} fonts={fonts} />
          </Step>
        </div>
        <aside className="order-1 lg:sticky lg:top-20 lg:order-2" aria-label="Your bouquet">
          <Preview bouquet={bouquet} fonts={fonts} ready={ready} />
        </aside>
      </div>
    </div>
  )
}
