"use client"

import * as React from "react"

import type { Fonts } from "@/lib/bouquet/draw/scene"
import { LETTER_MAX, hands } from "@/lib/bouquet/options"
import type { Action, Bouquet } from "@/lib/bouquet/state"
import { cn } from "@/lib/utils"

const field =
  // 16px on phones, or iOS zooms the page in on focus.
  "neu-inset w-full rounded-xl px-3 text-base outline-none sm:text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"

function Line({
  id,
  label,
  value,
  placeholder,
  max,
  onChange,
}: {
  id: string
  label: string
  value: string
  placeholder: string
  max: number
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className="font-heading text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={max}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={cn(field, "mt-1.5 h-11")}
      />
    </div>
  )
}

export function LetterForm({
  bouquet,
  dispatch,
  fonts,
}: {
  bouquet: Bouquet
  dispatch: React.Dispatch<Action>
  fonts: Fonts
}) {
  const set = (patch: Partial<Bouquet>) => dispatch({ type: "set", patch })
  const left = LETTER_MAX - bouquet.letter.length

  return (
    <div className="flex flex-col gap-4">
      <Line
        id="letter-opening"
        label="Opening line"
        value={bouquet.opening}
        placeholder="My dearest Ana,"
        max={60}
        onChange={(opening) => set({ opening })}
      />
      <div>
        <label htmlFor="letter-body" className="font-heading text-sm font-semibold">
          Your letter
        </label>
        <textarea
          id="letter-body"
          value={bouquet.letter}
          maxLength={LETTER_MAX}
          rows={7}
          placeholder="Every flower here was chosen for something I wanted to tell you…"
          onChange={(event) => set({ letter: event.target.value })}
          aria-describedby="letter-left"
          className={cn(field, "mt-1.5 resize-y py-2.5 leading-relaxed")}
        />
        <p id="letter-left" className="mt-1 text-right text-xs text-muted-foreground" aria-live="polite">
          {left < 100 ? `${left} characters left` : `Up to ${LETTER_MAX} characters`}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Line
          id="letter-signoff"
          label="Sign-off"
          value={bouquet.signoff}
          placeholder="With love,"
          max={40}
          onChange={(signoff) => set({ signoff })}
        />
        <Line
          id="letter-from"
          label="Your name"
          value={bouquet.from}
          placeholder="Sam"
          max={40}
          onChange={(from) => set({ from })}
        />
      </div>
      <fieldset>
        <legend className="font-heading text-sm font-semibold">Handwriting</legend>
        <div role="radiogroup" aria-label="Handwriting" className="mt-2 grid grid-cols-3 gap-2">
          {hands.map((hand) => {
            const on = bouquet.hand === hand.id
            return (
              <button
                key={hand.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set({ hand: hand.id })}
                className={cn(
                  "neu-control flex min-w-0 flex-col items-start gap-1 overflow-hidden rounded-xl border px-2.5 py-2.5 text-left sm:px-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  on ? "border-primary bg-primary/10" : "neu-raised-soft hover:bg-muted"
                )}
              >
                <span
                  className="text-[15px] leading-tight whitespace-nowrap text-foreground sm:text-lg"
                  style={{ fontFamily: fonts.hands[hand.id] }}
                  aria-hidden="true"
                >
                  {hand.sample}
                </span>
                <span className="text-xs text-muted-foreground">{hand.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}
