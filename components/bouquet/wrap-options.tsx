"use client"

import * as React from "react"

import { ribbons, tables, wraps } from "@/lib/bouquet/options"
import type { Action, Bouquet } from "@/lib/bouquet/state"
import { cn } from "@/lib/utils"

type Choice = { id: string; label: string; swatch: string }

function Swatches({
  label,
  choices,
  value,
  onChange,
}: {
  label: string
  choices: Choice[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <fieldset>
      <legend className="font-heading text-sm font-semibold">{label}</legend>
      <div role="radiogroup" aria-label={label} className="mt-2 flex flex-wrap gap-2">
        {choices.map((choice) => {
          const on = choice.id === value
          return (
            <button
              key={choice.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(choice.id)}
              className={cn(
                "neu-control inline-flex h-10 items-center gap-2 rounded-xl border pr-3 pl-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                on
                  ? "border-primary bg-primary/10 text-foreground"
                  : "neu-raised-soft text-muted-foreground hover:text-foreground"
              )}
            >
              <span
                aria-hidden="true"
                className="size-7 rounded-lg border border-black/10"
                style={{ background: choice.swatch }}
              />
              {choice.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function WrapOptions({
  bouquet,
  dispatch,
}: {
  bouquet: Bouquet
  dispatch: React.Dispatch<Action>
}) {
  return (
    <div className="flex flex-col gap-5">
      <Swatches
        label="Paper"
        value={bouquet.wrap}
        onChange={(id) => dispatch({ type: "set", patch: { wrap: id as Bouquet["wrap"] } })}
        choices={wraps.map((w) => ({
          id: w.id,
          label: w.label,
          swatch: `linear-gradient(135deg, ${w.light}, ${w.paper} 55%, ${w.shade})`,
        }))}
      />
      <Swatches
        label="Ribbon"
        value={bouquet.ribbon}
        onChange={(id) => dispatch({ type: "set", patch: { ribbon: id as Bouquet["ribbon"] } })}
        choices={ribbons.map((r) => ({ id: r.id, label: r.label, swatch: r.color }))}
      />
      <Swatches
        label="Table"
        value={bouquet.table}
        onChange={(id) => dispatch({ type: "set", patch: { table: id as Bouquet["table"] } })}
        choices={tables.map((t) => ({ id: t.id, label: t.label, swatch: t.base }))}
      />
    </div>
  )
}
