import { rng } from "@/lib/random"
import { readTag } from "../meanings"
import { hands, pick, ribbons, tables, wraps, type HandId } from "../options"
import type { Bouquet } from "../state"
import { arrange } from "./arrange"
import { drawLetter, drawTag, hasLetter, layoutLetter, tagHeight, type Pen } from "./card"
import { drawPiece } from "./greens"
import { drawHead } from "./heads"
import { drawSurface } from "./surface"
import { drawBackWrap, drawFrontWrap, drawGather, drawRibbon } from "./wrap"

/**
 * The whole picture: a flat lay of the wrapped bouquet on a table, its
 * meanings tag tied to the ribbon, and the letter beside it. Everything is
 * drawn in a 1080 x 1350 frame (4:5, the shape phones show best).
 */

export const WIDTH = 1080
export const HEIGHT = 1350

export type Fonts = { heading: string; hands: Record<HandId, string> }

const penFor: Record<HandId, Omit<Pen, "family">> = {
  pen: { size: 46, lead: 1.12, ink: "#24305a", paper: "#fbf6ea" },
  script: { size: 30, lead: 1.65, ink: "#3a2430", paper: "#fbf3ee" },
  typewriter: { size: 30, lead: 1.4, ink: "#2a2826", paper: "#f7f5ef" },
}

type Ctx = CanvasRenderingContext2D

let layer: { key: string; canvas: HTMLCanvasElement } | null = null

/** The wrapped bouquet alone, on a transparent canvas the size of the picture. */
function cachedLayer(key: string, scale: number, paint: (c: Ctx) => void) {
  if (layer?.key === key) return layer.canvas
  const canvas = layer?.canvas ?? document.createElement("canvas")
  canvas.width = Math.round(WIDTH * scale)
  canvas.height = Math.round(HEIGHT * scale)
  const c = canvas.getContext("2d")!
  c.setTransform(scale, 0, 0, scale, 0, 0)
  paint(c)
  layer = { key, canvas }
  return canvas
}

/** Draws the picture. `cache` keeps the bouquet layer between calls (the preview). */
export function drawScene(ctx: Ctx, bouquet: Bouquet, fonts: Fonts, scale: number, cache = false) {
  const table = pick(tables, bouquet.table)
  const wrap = pick(wraps, bouquet.wrap)
  const ribbon = pick(ribbons, bouquet.ribbon)
  const hand = pick(hands, bouquet.hand)
  const letter = {
    opening: bouquet.opening,
    body: bouquet.letter,
    signoff: bouquet.signoff,
    from: bouquet.from,
  }
  const withLetter = hasLetter(letter)

  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  drawSurface(ctx, table, WIDTH, HEIGHT, scale)

  const plan = arrange(bouquet.items, bouquet.seed)
  const { radius, lift } = plan

  // Where the ribbon ties and how far the bouquet leans; then as big as
  // fits above the tie and within the frame, once leaned.
  const tie = withLetter ? { x: 690, y: 890 } : { x: 530, y: 1000 }
  const lean = withLetter ? -0.22 : -0.08
  const cos = Math.cos(lean)
  const sin = Math.sin(lean)
  let up = 0
  let left = 0
  let right = 0
  for (const [x, y] of [
    [-plan.half, -plan.top],
    [plan.half, -plan.top],
    [-plan.half, 0],
    [plan.half, 0],
  ]) {
    up = Math.max(up, -(x * sin + y * cos))
    left = Math.max(left, -(x * cos - y * sin))
    right = Math.max(right, x * cos - y * sin)
  }
  const size = Math.min(withLetter ? 1.9 : 2.2, (tie.y - 50) / up, (tie.x - 20) / left, (WIDTH - tie.x - 20) / right)

  if (bouquet.items.length) {
    const paint = (c: Ctx) => {
      c.save()
      c.translate(tie.x, tie.y)
      c.rotate(lean)
      c.scale(size, size)
      drawBackWrap(c, wrap, radius, lift, plan.fan)
      for (const piece of plan.rim) drawPiece(c, piece)
      // Stems run from each head down to the tie; the front sheet hides most.
      c.lineCap = "round"
      c.strokeStyle = "#5f7f4c"
      c.lineWidth = 5
      for (const head of plan.heads) {
        c.beginPath()
        c.moveTo(head.x, head.y)
        c.quadraticCurveTo(head.x * 0.4, head.y * 0.45, head.x * 0.05, 0)
        c.stroke()
      }
      for (const piece of plan.fillers) drawPiece(c, piece)
      for (const head of plan.heads) drawHead(c, head)
      drawFrontWrap(c, wrap, radius, lift)
      // A small posy gets a smaller bow.
      c.scale(plan.bow, plan.bow)
      drawGather(c, wrap, rng(`gather-${bouquet.seed}`))
      drawRibbon(c, ribbon.color)
      c.restore()
    }
    if (cache) {
      // Thousands of petals: drawn once, then reused while the letter is typed.
      const key = JSON.stringify([bouquet.items, bouquet.seed, wrap.id, ribbon.id, withLetter, scale])
      const layer = cachedLayer(key, scale, paint)
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(layer, 0, 0)
      ctx.restore()
    } else {
      paint(ctx)
    }
  }

  if (bouquet.items.length) {
    // The tag hangs to the right of the bow on a length of twine.
    const tag = readTag(bouquet.items)
    const knot = { x: tie.x - sin * 6 * size * plan.bow, y: tie.y + cos * 6 * size * plan.bow }
    const h = tagHeight(ctx, tag, fonts.heading)
    // Clear of the bow's right loop, and still on the table.
    const tagX = Math.min(knot.x + 125, WIDTH - 325)
    const tagY = Math.min(knot.y + 100, HEIGHT - h - 40)
    const tilt = 0.09
    const hole = { x: tagX + Math.cos(tilt) * 150 - Math.sin(tilt) * 26, y: tagY + Math.sin(tilt) * 150 + Math.cos(tilt) * 26 }
    ctx.strokeStyle = "#e9dfcc"
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(knot.x, knot.y)
    ctx.bezierCurveTo(knot.x + 30, knot.y + 60, hole.x - 40, hole.y - 50, hole.x, hole.y)
    ctx.stroke()
    ctx.save()
    ctx.translate(tagX, tagY)
    ctx.rotate(tilt)
    drawTag(ctx, tag, fonts.heading, "#3d2f28")
    ctx.restore()
  }

  if (withLetter) {
    const pen: Pen = { family: fonts.hands[hand.id], ...penFor[hand.id] }
    const layout = layoutLetter(ctx, letter, pen, 560, 540)
    ctx.save()
    // Short notes get a shorter card, still resting near the bottom.
    ctx.translate(48, 1310 - layout.height)
    ctx.rotate(-0.05)
    drawLetter(ctx, layout, pen, 560)
    ctx.restore()
  }
}

/**
 * Renders the picture off screen at full size. JPEG keeps it small enough
 * to send in a chat; the clipboard only takes PNG.
 */
export function exportImage(
  bouquet: Bouquet,
  fonts: Fonts,
  type: "image/jpeg" | "image/png" = "image/jpeg",
  scale = 2
): Promise<Blob> {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH * scale
  canvas.height = HEIGHT * scale
  drawScene(canvas.getContext("2d")!, bouquet, fonts, scale)
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be made."))),
      type,
      0.92
    )
  )
}
