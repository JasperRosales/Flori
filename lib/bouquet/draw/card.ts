import { rng } from "@/lib/random"
import type { Tag } from "../meanings"
import { alpha, darken } from "./color"

/** The letter and the meanings tag: paper with words on it. */

type Ctx = CanvasRenderingContext2D

export type Letter = { opening: string; body: string; signoff: string; from: string }

export type Pen = {
  family: string
  /** Largest size tried; the text shrinks from here until it fits. */
  size: number
  lead: number
  ink: string
  paper: string
}

export function hasLetter(l: Letter) {
  // A sign-off alone ("With love,") is only the default, not a letter.
  return [l.opening, l.body, l.from].some((s) => s.trim())
}

/** Breaks text into lines no wider than width, keeping blank lines. */
export function wrapText(ctx: Ctx, text: string, width: number): string[] {
  const out: string[] = []
  for (const para of text.split("\n")) {
    const words = para.split(/\s+/).filter(Boolean)
    if (!words.length) {
      out.push("")
      continue
    }
    let line = ""
    for (let word of words) {
      // A word wider than the line is split by letters.
      while (ctx.measureText(word).width > width) {
        let cut = word.length - 1
        while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > width) cut--
        if (line) out.push(line)
        out.push(word.slice(0, cut))
        line = ""
        word = word.slice(cut)
      }
      const next = line ? `${line} ${word}` : word
      if (ctx.measureText(next).width > width && line) {
        out.push(line)
        line = word
      } else {
        line = next
      }
    }
    out.push(line)
  }
  return out
}

function paper(ctx: Ctx, w: number, h: number, color: string, seed: string) {
  const k = Math.hypot(ctx.getTransform().a, ctx.getTransform().b)
  ctx.save()
  ctx.shadowColor = "rgba(25, 15, 10, 0.32)"
  ctx.shadowBlur = 28 * k
  ctx.shadowOffsetY = 10 * k
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
  // Fibres.
  const random = rng(seed)
  for (let i = 0; i < 320; i++) {
    ctx.strokeStyle = alpha(darken(color, 0.3), 0.06 + random() * 0.06)
    ctx.lineWidth = 0.7
    const x = random() * w
    const y = random() * h
    const a = random() * Math.PI
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7)
    ctx.stroke()
  }
}

export type LetterLayout = { lines: { text: string; right?: boolean }[]; size: number; height: number }

/**
 * Fits the letter to a card w wide and at most maxH tall: the text
 * shrinks until it fits, and a short note gets a shorter card.
 */
export function layoutLetter(ctx: Ctx, letter: Letter, pen: Pen, w: number, maxH: number): LetterLayout {
  const pad = Math.round(w * 0.085)
  const width = w - pad * 2
  let size = pen.size
  let lines: LetterLayout["lines"] = []
  for (; size >= pen.size * 0.45; size -= 1) {
    ctx.font = `${size}px ${pen.family}`
    lines = []
    if (letter.opening.trim()) {
      lines.push(...wrapText(ctx, letter.opening.trim(), width).map((text) => ({ text })))
      lines.push({ text: "" })
    }
    if (letter.body.trim()) {
      lines.push(...wrapText(ctx, letter.body.trim(), width).map((text) => ({ text })))
    }
    const sign = [letter.signoff.trim(), letter.from.trim()].filter(Boolean)
    if (sign.length) {
      lines.push({ text: "" })
      for (const s of sign) lines.push(...wrapText(ctx, s, width).map((text) => ({ text, right: true })))
    }
    if (lines.length * size * pen.lead <= maxH - pad * 2) break
  }
  const height = Math.min(maxH, Math.max(maxH * 0.55, lines.length * size * pen.lead + pad * 2.2))
  return { lines, size, height }
}

/** Card with a folded crease, and the letter written on it. */
export function drawLetter(ctx: Ctx, layout: LetterLayout, pen: Pen, w: number) {
  const { lines, size, height: h } = layout
  paper(ctx, w, h, pen.paper, "letter")
  // It was folded in half to fit the envelope.
  const crease = ctx.createLinearGradient(0, h / 2 - 6, 0, h / 2 + 6)
  crease.addColorStop(0, "rgba(255, 255, 255, 0)")
  crease.addColorStop(0.45, "rgba(255, 255, 255, 0.55)")
  crease.addColorStop(0.55, "rgba(60, 40, 30, 0.12)")
  crease.addColorStop(1, "rgba(60, 40, 30, 0)")
  ctx.fillStyle = crease
  ctx.fillRect(0, h / 2 - 6, w, 12)

  const pad = Math.round(w * 0.085)
  ctx.font = `${size}px ${pen.family}`
  ctx.fillStyle = pen.ink
  ctx.textBaseline = "alphabetic"
  const lead = size * pen.lead
  lines.forEach((line, i) => {
    const y = pad + size + i * lead
    if (y > h - pad * 0.5) return
    ctx.textAlign = line.right ? "right" : "left"
    ctx.fillText(line.text, line.right ? w - pad : pad, y)
  })
  ctx.textAlign = "left"
}

const TAG_W = 300

/** Height the tag will need, so the scene can keep it on the table. */
export function tagHeight(ctx: Ctx, tag: Tag, family: string) {
  return layoutTag(ctx, tag, family).height
}

function layoutTag(ctx: Ctx, tag: Tag, family: string) {
  const pad = 26
  const width = TAG_W - pad * 2
  const rows: { text: string; font: string; gap: number; rule?: boolean }[] = []
  const label = `600 21px ${family}`
  const meaning = `italic 17px ${family}`
  for (const line of tag.lines) {
    ctx.font = label
    for (const t of wrapText(ctx, line.label, width)) rows.push({ text: t, font: label, gap: 25 })
    ctx.font = meaning
    for (const t of wrapText(ctx, line.meaning, width)) rows.push({ text: t, font: meaning, gap: 22 })
    rows[rows.length - 1].gap += 10
  }
  if (tag.more) rows.push({ text: `and ${tag.more} more`, font: meaning, gap: 30 })
  if (tag.count) {
    rows.push({ text: "", font: meaning, gap: 26, rule: true })
    ctx.font = label
    for (const t of wrapText(ctx, tag.count.label, width)) rows.push({ text: t, font: label, gap: 25 })
    ctx.font = meaning
    for (const t of wrapText(ctx, tag.count.meaning, width)) rows.push({ text: t, font: meaning, gap: 22 })
  }
  const top = 70
  // Room at the foot for the florist's stamp.
  const height = top + rows.reduce((sum, row) => sum + row.gap, 0) + pad + 22
  return { rows, pad, top, height }
}

/** A luggage-style card tag, its hole at (TAG_W / 2, 26). */
export function drawTag(ctx: Ctx, tag: Tag, family: string, ink: string) {
  const { rows, pad, top, height } = layoutTag(ctx, tag, family)
  const cut = 34
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cut, 0)
  ctx.lineTo(TAG_W - cut, 0)
  ctx.lineTo(TAG_W, cut)
  ctx.lineTo(TAG_W, height)
  ctx.lineTo(0, height)
  ctx.lineTo(0, cut)
  ctx.closePath()
  ctx.clip()
  paper(ctx, TAG_W, height, "#f5eee0", "tag")
  ctx.restore()

  // Reinforced hole.
  ctx.fillStyle = "#d9c9ad"
  ctx.beginPath()
  ctx.arc(TAG_W / 2, 26, 13, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "rgba(40, 25, 15, 0.55)"
  ctx.beginPath()
  ctx.arc(TAG_W / 2, 26, 6, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = ink
  ctx.textBaseline = "alphabetic"
  let y = top
  for (const row of rows) {
    if (row.rule) {
      ctx.fillStyle = alpha(ink, 0.3)
      ctx.fillRect(pad, y - 10, TAG_W - pad * 2, 1)
      ctx.fillStyle = ink
    } else {
      ctx.font = row.font
      ctx.fillText(row.text, pad, y)
    }
    y += row.gap
  }
  // Stamped like a florist's shop tag.
  ctx.font = `italic 14px ${family}`
  ctx.fillStyle = alpha(ink, 0.5)
  ctx.textAlign = "right"
  ctx.fillText("from the Flori garden", TAG_W - pad, height - 18)
  ctx.textAlign = "left"
  return { width: TAG_W, height }
}
