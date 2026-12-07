import { alpha, darken, lighten, mix } from "./color"
import { dot, floret, petal, stamens, type Ctx } from "./kit"
import { leaf } from "./leaves"
import { blossom } from "./sprigs"
import { TAU, berry, stem, twig, type Piece } from "./twig"

/**
 * Filler sprays tucked between the heads, each with its own flowers:
 * baby's breath puffs, jasmine stars, azalea trusses, honeysuckle
 * trumpets, holly and mistletoe berries, witch hazel's spidery ribbons.
 */

/** Twigs fanning out from the base; calls `tip` at the end of each. */
function fan(ctx: Ctx, p: Piece, n: number, width: number, color: string, tip: (i: number, l: number) => void) {
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n - 1) - 0.5) * 1.1 + (p.random() - 0.5) * 0.2
    const l = p.len * (0.6 + p.random() * 0.4)
    const curl = (p.random() - 0.5) * l * 0.2
    ctx.save()
    ctx.rotate(a)
    twig(ctx, l, Math.max(0.8, p.len * width), color, curl)
    ctx.translate(l, curl)
    tip(i, l)
    ctx.restore()
  }
}

/** A star of narrow petals: jasmine (5) and winter jasmine (6). */
function star(ctx: Ctx, r: number, color: string, petals: number, random: () => number) {
  const spin = random() * TAU
  for (let i = 0; i < petals; i++) {
    ctx.save()
    ctx.rotate(spin + (i / petals) * TAU)
    petal(ctx, "round", r, r * 0.3, color, { base: 0.35, veins: 0, crease: true, drop: i === 0 })
    ctx.restore()
  }
  dot(ctx, 0, 0, r * 0.12, darken(color, 0.3))
}

function babysBreath(ctx: Ctx, p: Piece) {
  const twigColor = "#8ea07a"
  fan(ctx, p, 7, 0.007, twigColor, (_, l) => {
    // Each twig forks into a cloud of tiny double puffs.
    for (let k = 0; k < 8; k++) {
      const a = (p.random() - 0.5) * 2.4
      const d = l * (0.1 + p.random() * 0.25)
      const x = Math.cos(a) * d - l * 0.1
      const y = Math.sin(a) * d
      ctx.strokeStyle = twigColor
      ctx.lineWidth = Math.max(0.5, p.len * 0.004)
      ctx.beginPath()
      ctx.moveTo(-l * 0.15, 0)
      ctx.lineTo(x, y)
      ctx.stroke()
      floret(ctx, x, y, p.len * (0.026 + p.random() * 0.01), p.color, 5, p.random() * TAU, "#d9d4c0")
    }
  })
}

function jasmine(ctx: Ctx, p: Piece, petals: number) {
  const winter = petals === 6
  fan(ctx, p, 5, 0.01, winter ? "#4f7a3a" : darken(p.green, 0.15), (i, l) => {
    ctx.save()
    ctx.translate(-l * 0.45, 0)
    ctx.rotate(i % 2 ? 0.8 : -0.8)
    leaf(ctx, "elliptic", p.len * (winter ? 0.08 : 0.14), p.len * (winter ? 0.025 : 0.04), p.green, { gloss: true, veins: 3 })
    ctx.restore()
    const flowers = winter ? 3 : 3
    for (let k = 0; k < flowers; k++) {
      const x = winter ? -l * (0.1 + k * 0.25) : Math.cos(k * 2.1) * p.len * 0.05
      const y = winter ? (k % 2 ? 1 : -1) * p.len * 0.03 : Math.sin(k * 2.1) * p.len * 0.05
      ctx.save()
      ctx.translate(x, y)
      star(ctx, p.len * (winter ? 0.055 : 0.06), k === 2 && !winter ? lighten(p.color, 0.05) : p.color, petals, p.random)
      ctx.restore()
    }
    if (!winter) {
      // A pink-tipped bud.
      ctx.fillStyle = mix(p.color, "#e8a0b4", 0.6)
      ctx.beginPath()
      ctx.ellipse(p.len * 0.06, p.len * 0.03, p.len * 0.035, p.len * 0.012, 0.6, 0, TAU)
      ctx.fill()
    }
  })
}

function azalea(ctx: Ctx, p: Piece) {
  fan(ctx, p, 3, 0.014, "#6f5a46", (_, l) => {
    for (let k = 0; k < 5; k++) {
      ctx.save()
      ctx.translate(-l * 0.2, 0)
      ctx.rotate(k * 1.25 + 0.3)
      leaf(ctx, "elliptic", p.len * 0.16, p.len * 0.05, p.green, { veins: 3, gloss: true })
      ctx.restore()
    }
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + p.random()
      ctx.save()
      ctx.translate(Math.cos(a) * p.len * 0.06, Math.sin(a) * p.len * 0.06)
      const spin = p.random() * TAU
      const r = p.len * 0.09
      for (let i = 0; i < 5; i++) {
        ctx.save()
        ctx.rotate(spin + (i / 5) * TAU)
        petal(ctx, "wide", r, r * 0.45, p.color, {
          base: 0.3,
          veins: 2,
          drop: i === 0,
          // Freckles on the top petal.
          inside: i === 0 ? () => {
            for (let j = 0; j < 6; j++) dot(ctx, r * (0.2 + j * 0.06), (j % 2 ? 1 : -1) * r * 0.05, r * 0.03, darken(p.color, 0.45))
          } : undefined,
        })
        ctx.restore()
      }
      stamens(ctx, 5, r * 0.9, lighten(p.color, 0.3), darken(p.color, 0.4), p.random, 0.6)
      ctx.restore()
    }
  })
}

function honeysuckle(ctx: Ctx, p: Piece) {
  fan(ctx, p, 4, 0.011, "#7a6a4a", (_, l) => {
    for (const s of [-1, 1]) {
      ctx.save()
      ctx.translate(-l * 0.25, 0)
      ctx.rotate(s * 1.1)
      leaf(ctx, "ovate", p.len * 0.12, p.len * 0.06, p.green, { veins: 3 })
      ctx.restore()
    }
    // A whorl of long trumpets, pink at the base and cream at the lips.
    for (let k = 0; k < 6; k++) {
      ctx.save()
      ctx.rotate((k / 6) * TAU * 0.7 - 1.1)
      const t = p.len * 0.16
      const g = ctx.createLinearGradient(0, 0, t, 0)
      g.addColorStop(0, mix(p.color, "#d0607a", 0.6))
      g.addColorStop(1, lighten(p.color, 0.2))
      ctx.strokeStyle = g
      ctx.lineCap = "round"
      ctx.lineWidth = p.len * 0.018
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(t * 0.5, t * 0.08, t, 0)
      ctx.stroke()
      ctx.translate(t, 0)
      ctx.rotate(-0.9)
      petal(ctx, "wide", p.len * 0.06, p.len * 0.03, lighten(p.color, 0.15), { veins: 0, drop: false })
      ctx.rotate(1.9)
      petal(ctx, "strap", p.len * 0.05, p.len * 0.01, lighten(p.color, 0.1), { veins: 0, drop: false })
      ctx.restore()
    }
    stamens(ctx, 5, p.len * 0.2, "#f3ecd2", "#d9a21b", p.random, 0.4)
  })
}

function holly(ctx: Ctx, p: Piece) {
  fan(ctx, p, 4, 0.013, darken(p.green, 0.2), (i, l) => {
    for (let k = 0; k < 3; k++) {
      ctx.save()
      ctx.translate(-l * (0.1 + k * 0.28), 0)
      ctx.rotate((k + i) % 2 ? 0.8 : -0.8)
      leaf(ctx, "holly", p.len * 0.2, p.len * 0.07, p.green, { gloss: true, veins: 4 })
      ctx.restore()
    }
    for (let k = 0; k < 4; k++) {
      const a = k * 2.39996
      berry(ctx, -l * 0.15 + Math.cos(a) * p.len * 0.03, Math.sin(a) * p.len * 0.03, p.len * 0.028, p.color)
    }
  })
}

function mistletoe(ctx: Ctx, p: Piece) {
  fan(ctx, p, 4, 0.012, "#9aa86a", (i) => {
    // Forked tips, each with a pair of blunt leaves.
    for (const s of [-1, 1]) {
      ctx.save()
      ctx.rotate(s * 0.5)
      leaf(ctx, "oblong", p.len * 0.27, p.len * 0.06, p.green, { veins: 0 })
      ctx.restore()
    }
    for (let k = 0; k < 4; k++) {
      const a = k * 2.39996 + i
      const x = Math.cos(a) * p.len * 0.025
      const y = Math.sin(a) * p.len * 0.025
      ctx.fillStyle = alpha(p.color, 0.92)
      ctx.beginPath()
      ctx.arc(x, y, p.len * 0.03, 0, TAU)
      ctx.fill()
      ctx.strokeStyle = alpha("#b8b49a", 0.6)
      ctx.lineWidth = Math.max(0.5, p.len * 0.004)
      ctx.stroke()
      dot(ctx, x - p.len * 0.007, y - p.len * 0.007, p.len * 0.007, alpha("#ffffff", 0.9))
    }
  })
}

function witchHazel(ctx: Ctx, p: Piece) {
  fan(ctx, p, 5, 0.012, "#6a5240", (_, l) => {
    // Bare twigs crowded with spidery flowers: four crinkled ribbons each.
    for (let k = 0; k < 4; k++) {
      ctx.save()
      ctx.translate(-l * (0.1 + k * 0.22), (k % 2 ? 1 : -1) * p.len * 0.015)
      const spin = p.random() * TAU
      for (let i = 0; i < 4; i++) {
        ctx.save()
        ctx.rotate(spin + (i / 4) * TAU)
        petal(ctx, "ruffle", p.len * 0.07, p.len * 0.008, i % 2 ? p.color : lighten(p.color, 0.1), { phase: i * 2, veins: 0, drop: false, rim: 0 })
        ctx.restore()
      }
      dot(ctx, 0, 0, p.len * 0.012, "#7a2a1a")
      ctx.restore()
    }
  })
}

export function spray(ctx: Ctx, p: Piece) {
  switch (p.slug) {
    case "baby-s-breath":
      return babysBreath(ctx, p)
    case "jasmine":
      return jasmine(ctx, p, 5)
    case "winter-jasmine":
      return jasmine(ctx, p, 6)
    case "azalea":
      return azalea(ctx, p)
    case "honeysuckle":
      return honeysuckle(ctx, p)
    case "holly":
      return holly(ctx, p)
    case "mistletoe":
      return mistletoe(ctx, p)
    case "witch-hazel":
      return witchHazel(ctx, p)
  }
  stem(ctx, p.len * 0.6, Math.max(1, p.len * 0.012), darken(p.green, 0.1), 0)
  fan(ctx, p, 5, 0.012, darken(p.green, 0.1), () => blossom(ctx, 0, 0, p.len * 0.06, p.color, p.random))
}
