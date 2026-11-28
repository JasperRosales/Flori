import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from "three"

/** Canvas-drawn textures, made once in the browser and cached. */

const cache = new Map<string, Texture>()

function canvasTexture(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  { repeat, color = true }: { repeat?: number; color?: boolean } = {}
) {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  draw(ctx)
  const texture = new CanvasTexture(canvas)
  if (color) texture.colorSpace = SRGBColorSpace
  if (repeat) {
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(repeat, repeat)
  }
  texture.anisotropy = 4
  cache.set(key, texture)
  return texture
}

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

/** Soft white dot for glows, lantern halos and fireflies. */
export function glowTexture() {
  return canvasTexture("glow", 128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, "rgba(255,255,255,1)")
    g.addColorStop(0.25, "rgba(255,255,255,0.55)")
    g.addColorStop(1, "rgba(255,255,255,0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
}

/** Lawn: near-white speckle so the material colour does the work. */
export function grassTexture() {
  return canvasTexture(
    "grass",
    256,
    256,
    (ctx) => {
      const r = seeded(7)
      ctx.fillStyle = "#f2f2f2"
      ctx.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 2600; i++) {
        const v = 200 + Math.floor(r() * 55)
        ctx.fillStyle = `rgb(${v - 10},${v},${v - 18})`
        ctx.fillRect(r() * 256, r() * 256, 1 + r() * 2, 2 + r() * 4)
      }
    },
    { repeat: 26 }
  )
}

export function gravelTexture() {
  return canvasTexture(
    "gravel",
    256,
    256,
    (ctx) => {
      const r = seeded(19)
      ctx.fillStyle = "#efefef"
      ctx.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 1800; i++) {
        const v = 190 + Math.floor(r() * 65)
        ctx.fillStyle = `rgb(${v},${v - 4},${v - 10})`
        ctx.beginPath()
        ctx.arc(r() * 256, r() * 256, 0.8 + r() * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
    },
    { repeat: 4 }
  )
}

/** Plaza: concentric rings of flagstones around the sundial. */
export function pavingTexture() {
  return canvasTexture("paving", 1024, 1024, (ctx) => {
    const r = seeded(31)
    ctx.fillStyle = "#e6ddd1"
    ctx.fillRect(0, 0, 1024, 1024)
    const c = 512
    const rings = [0, 120, 230, 345, 450, 512]
    for (let k = 0; k < rings.length - 1; k++) {
      const inner = rings[k]
      const outer = rings[k + 1]
      const stones = Math.max(6, Math.round((Math.PI * (inner + outer)) / 110))
      for (let s = 0; s < stones; s++) {
        const a0 = (s / stones) * Math.PI * 2 + k * 0.3
        const a1 = ((s + 1) / stones) * Math.PI * 2 + k * 0.3
        const v = 205 + Math.floor(r() * 35)
        ctx.fillStyle = `rgb(${v + 8},${v},${v - 12})`
        ctx.beginPath()
        ctx.arc(c, c, outer - 5, a0 + 0.012, a1 - 0.012)
        ctx.arc(c, c, Math.max(inner + 5, 0), a1 - 0.012, a0 + 0.012, true)
        ctx.closePath()
        ctx.fill()
      }
    }
  })
}

/** Sundial face: numerals I to XII and a motto. */
export function dialTexture() {
  return canvasTexture("dial", 512, 512, (ctx) => {
    const c = 256
    const g = ctx.createRadialGradient(c, c, 40, c, c, 256)
    g.addColorStop(0, "#c9a777")
    g.addColorStop(1, "#9c7a4f")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
    ctx.strokeStyle = "#5d4430"
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(c, c, 236, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(c, c, 168, 0, Math.PI * 2)
    ctx.stroke()
    const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"]
    ctx.fillStyle = "#4a3424"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "600 34px Georgia, 'Times New Roman', serif"
    numerals.forEach((n, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2
      ctx.save()
      ctx.translate(c + Math.cos(a) * 202, c + Math.sin(a) * 202)
      ctx.rotate(a + Math.PI / 2)
      ctx.fillText(n, 0, 0)
      ctx.restore()
      ctx.beginPath()
      ctx.moveTo(c + Math.cos(a) * 168, c + Math.sin(a) * 168)
      ctx.lineTo(c + Math.cos(a) * 180, c + Math.sin(a) * 180)
      ctx.stroke()
    })
    ctx.font = "italic 26px Georgia, 'Times New Roman', serif"
    ctx.fillText("count the blooms", c, c + 96)
  })
}

/** Wooden plant-marker sign for a bed. */
export function signTexture(title: string, detail: string) {
  return canvasTexture(`sign-${title}`, 512, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, "#b48d6c")
    g.addColorStop(1, "#9a7556")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 256)
    const r = seeded(title.length * 97)
    ctx.strokeStyle = "rgba(80,52,34,0.25)"
    for (let i = 0; i < 14; i++) {
      ctx.lineWidth = 1 + r() * 2
      ctx.beginPath()
      const y = r() * 256
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(170, y + r() * 16 - 8, 340, y + r() * 16 - 8, 512, y)
      ctx.stroke()
    }
    ctx.strokeStyle = "#6a4b34"
    ctx.lineWidth = 10
    ctx.strokeRect(5, 5, 502, 246)
    ctx.fillStyle = "#fbf6ee"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "700 76px Georgia, 'Times New Roman', serif"
    ctx.fillText(title, 256, 108)
    ctx.font = "500 34px ui-monospace, Menlo, monospace"
    ctx.fillStyle = "#f3e6d4"
    ctx.fillText(detail, 256, 186)
  })
}
