import { rng } from "@/lib/random"
import type { Table } from "../options"
import { alpha, darken, lighten } from "./color"

/**
 * The table the bouquet lies on. Textures are noisy and slow-ish to draw,
 * so each one is painted once per size and reused.
 */

type Ctx = CanvasRenderingContext2D

const cache = new Map<string, HTMLCanvasElement>()

function linen(ctx: Ctx, w: number, h: number, base: string, random: () => number) {
  // Warp and weft threads.
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = random() > 0.5 ? alpha(lighten(base, 0.4), 0.05 + random() * 0.06) : alpha(darken(base, 0.4), 0.04 + random() * 0.05)
    ctx.fillRect(0, y, w, 1.2)
  }
  for (let x = 0; x < w; x += 3) {
    ctx.fillStyle = random() > 0.5 ? alpha(lighten(base, 0.4), 0.04 + random() * 0.05) : alpha(darken(base, 0.4), 0.03 + random() * 0.04)
    ctx.fillRect(x, 0, 1.2, h)
  }
  // Slubs: the thicker bits that make linen look like linen.
  for (let i = 0; i < 260; i++) {
    const horizontal = random() > 0.5
    ctx.fillStyle = alpha(random() > 0.5 ? lighten(base, 0.35) : darken(base, 0.25), 0.18)
    const x = random() * w
    const y = random() * h
    const l = 20 + random() * 70
    if (horizontal) ctx.fillRect(x, y, l, 1.6)
    else ctx.fillRect(x, y, 1.6, l)
  }
}

function walnut(ctx: Ctx, w: number, h: number, base: string, random: () => number) {
  const plank = h / 4.6
  for (let p = 0; p * plank < h; p++) {
    const top = p * plank
    ctx.fillStyle = alpha(p % 2 ? lighten(base, 0.08) : darken(base, 0.06), 0.9)
    ctx.fillRect(0, top, w, plank)
    // Grain: long, gently wavy lines.
    for (let i = 0; i < 70; i++) {
      const y0 = top + random() * plank
      const amp = 2 + random() * 6
      const freq = 0.002 + random() * 0.006
      const phase = random() * 10
      ctx.strokeStyle = alpha(random() > 0.4 ? darken(base, 0.35) : lighten(base, 0.2), 0.12 + random() * 0.18)
      ctx.lineWidth = 0.6 + random() * 1.6
      ctx.beginPath()
      for (let x = 0; x <= w; x += 24) {
        const y = y0 + Math.sin(x * freq + phase) * amp
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    ctx.fillStyle = alpha(darken(base, 0.6), 0.7)
    ctx.fillRect(0, top, w, 2)
  }
}

function plaster(ctx: Ctx, w: number, h: number, base: string, random: () => number) {
  for (let i = 0; i < 90; i++) {
    const x = random() * w
    const y = random() * h
    const r = 60 + random() * 220
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    const tone = random() > 0.5 ? lighten(base, 0.3) : darken(base, 0.15)
    g.addColorStop(0, alpha(tone, 0.12))
    g.addColorStop(1, alpha(tone, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = alpha(random() > 0.5 ? "#ffffff" : darken(base, 0.4), 0.1 + random() * 0.12)
    ctx.fillRect(random() * w, random() * h, 1.4, 1.4)
  }
}

const painters = { linen, walnut, plaster }

/** Paints the table at width x height logical pixels, times scale. */
export function drawSurface(ctx: Ctx, table: Table, width: number, height: number, scale: number) {
  const key = `${table.id}-${width}x${height}@${scale}`
  let tile = cache.get(key)
  if (!tile) {
    tile = document.createElement("canvas")
    tile.width = Math.round(width * scale)
    tile.height = Math.round(height * scale)
    const t = tile.getContext("2d")!
    t.scale(scale, scale)
    t.fillStyle = table.base
    t.fillRect(0, 0, width, height)
    painters[table.id](t, width, height, table.base, rng(`table-${table.id}`))
    // Soft light from the top left, falling off toward the corners.
    const light = t.createRadialGradient(width * 0.35, height * 0.25, 0, width * 0.5, height * 0.5, height * 0.85)
    light.addColorStop(0, "rgba(255, 252, 245, 0.16)")
    light.addColorStop(0.6, "rgba(255, 252, 245, 0)")
    light.addColorStop(1, "rgba(20, 12, 8, 0.28)")
    t.fillStyle = light
    t.fillRect(0, 0, width, height)
    if (cache.size > 6) cache.clear()
    cache.set(key, tile)
  }
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(tile, 0, 0)
  ctx.restore()
}
