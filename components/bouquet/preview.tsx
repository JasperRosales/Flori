"use client"

import { ChevronUp, Copy, Download, Printer, Share2 } from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"

import { HEIGHT, WIDTH, drawScene, exportImage, type Fonts } from "@/lib/bouquet/draw/scene"
import { totalStems, type Bouquet } from "@/lib/bouquet/state"
import { cn } from "@/lib/utils"

const action =
  "neu-control neu-3d-button inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"

const FILE = "flori-bouquet.jpg"

const never = () => () => {}

/** A browser capability: false while rendering on the server. */
function useBrowser(test: () => boolean) {
  return React.useSyncExternalStore(never, test, () => false)
}

/** Waits for the faces the picture uses, so the first draw isn't in a fallback. */
function useFontsReady(fonts: Fonts) {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    let live = true
    const families = [fonts.heading, ...Object.values(fonts.hands)]
    const loads = families.flatMap((family) => [
      document.fonts.load(`32px ${family}`),
      document.fonts.load(`italic 32px ${family}`),
    ])
    Promise.allSettled(loads).then(() => live && setReady(true))
    return () => {
      live = false
    }
  }, [fonts])
  return ready
}

export function Preview({ bouquet, fonts, ready }: { bouquet: Bouquet; fonts: Fonts; ready: boolean }) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const thumb = React.useRef<HTMLCanvasElement>(null)
  const card = React.useRef<HTMLDivElement>(null)
  const away = useScrolledPast(card)
  const fontsReady = useFontsReady(fonts)
  const [status, setStatus] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [printSrc, setPrintSrc] = React.useState<string | null>(null)
  const can = {
    copy: useBrowser(() => typeof ClipboardItem !== "undefined" && !!navigator.clipboard?.write),
    // Phones can hand a file straight to a chat app.
    share: useBrowser(
      () => !!navigator.canShare?.({ files: [new File([], FILE, { type: "image/jpeg" })] })
    ),
  }

  // Redraw on the next frame after any change; typing stays smooth.
  React.useEffect(() => {
    if (!ready || !fontsReady) return
    const frame = requestAnimationFrame(() => {
      const el = canvas.current
      if (!el) return
      const scale = Math.min(window.devicePixelRatio || 1, 2) * (el.clientWidth / WIDTH)
      const w = Math.round(WIDTH * scale)
      if (el.width !== w) {
        el.width = w
        el.height = Math.round(HEIGHT * scale)
      }
      drawScene(el.getContext("2d")!, bouquet, fonts, scale, true)
      const t = thumb.current
      if (t) {
        const tc = t.getContext("2d")!
        tc.clearRect(0, 0, t.width, t.height)
        tc.drawImage(el, 0, 0, t.width, t.height)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [bouquet, fonts, ready, fontsReady])

  React.useEffect(() => {
    if (!status) return
    const t = window.setTimeout(() => setStatus(""), 3000)
    return () => window.clearTimeout(t)
  }, [status])

  async function run(job: (blob: Blob) => Promise<void> | void, type?: "image/png") {
    setBusy(true)
    try {
      await job(await exportImage(bouquet, fonts, type))
    } catch (error) {
      // A closed share sheet isn't a failure.
      if ((error as Error)?.name !== "AbortError") {
        setStatus("The picture couldn’t be made. Try again, or use Save picture.")
      }
    } finally {
      setBusy(false)
    }
  }

  const save = () =>
    run((blob) => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = FILE
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setStatus("Picture saved.")
    })

  const copy = () =>
    run(async (blob) => {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
      setStatus("Picture copied. Paste it into a chat to send it.")
    }, "image/png")

  const share = () =>
    run(async (blob) => {
      await navigator.share({ files: [new File([blob], FILE, { type: "image/jpeg" })] })
    })

  const print = () =>
    run((blob) => {
      setPrintSrc((old) => {
        if (old) URL.revokeObjectURL(old)
        return URL.createObjectURL(blob)
      })
    })

  const empty = bouquet.items.length === 0
  const drawn = ready && fontsReady

  return (
    <div className="print:hidden">
      <div ref={card} className="neu-raised relative scroll-mt-20 overflow-hidden rounded-3xl p-2">
        <canvas
          ref={canvas}
          role="img"
          aria-label={empty ? "An empty table, waiting for flowers" : "Your wrapped bouquet, its tag and your letter"}
          className={cn("block aspect-[4/5] w-full rounded-2xl bg-muted transition-opacity", drawn ? "opacity-100" : "opacity-0")}
        />
        {empty && drawn && (
          <p className="absolute inset-x-8 top-1/2 -translate-y-1/2 rounded-2xl bg-card/85 p-4 text-center text-sm text-foreground backdrop-blur">
            Your bouquet appears here. Choose a flower to start.
          </p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={save} disabled={busy || empty} className={cn(action, "col-span-2 border-primary bg-primary text-primary-foreground hover:bg-primary/90")}>
          <Download aria-hidden="true" className="size-4" />
          Save picture
        </button>
        {can.share && (
          <button type="button" onClick={share} disabled={busy || empty} className={cn(action, "neu-raised-soft hover:bg-muted")}>
            <Share2 aria-hidden="true" className="size-4" />
            Send
          </button>
        )}
        {can.copy && (
          <button type="button" onClick={copy} disabled={busy || empty} className={cn(action, "neu-raised-soft hover:bg-muted")}>
            <Copy aria-hidden="true" className="size-4" />
            Copy picture
          </button>
        )}
        <button
          type="button"
          onClick={print}
          disabled={busy || empty}
          className={cn(action, "neu-raised-soft hover:bg-muted", can.share === can.copy && "col-span-2")}
        >
          <Printer aria-hidden="true" className="size-4" />
          Print
        </button>
      </div>
      <p className="mt-2 min-h-5 text-center text-xs text-muted-foreground" role="status">
        {status}
      </p>

      {/* Phones: once the picture scrolls away, keep a glimpse of it and Save in reach. */}
      <div
        aria-hidden={!away || empty}
        className={cn(
          "fixed inset-x-3 z-40 flex items-center gap-3 rounded-2xl border border-border/60 bg-card/90 p-2 pr-2.5 shadow-lg backdrop-blur-md transition-all duration-300 lg:hidden",
          away && !empty ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        )}
        style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 0.75rem)" }}
      >
        <button
          type="button"
          tabIndex={away && !empty ? 0 : -1}
          onClick={() => card.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <canvas ref={thumb} width={88} height={110} className="h-[55px] w-11 shrink-0 rounded-lg bg-muted" />
          <span className="min-w-0">
            <span className="block truncate font-heading text-sm font-semibold">Your bouquet</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              {totalStems(bouquet.items)} stems · see it
              <ChevronUp aria-hidden="true" className="size-3.5" />
            </span>
          </span>
        </button>
        <button
          type="button"
          tabIndex={away && !empty ? 0 : -1}
          onClick={save}
          disabled={busy || empty}
          className={cn(action, "h-10 border-primary bg-primary px-3.5 text-primary-foreground hover:bg-primary/90")}
        >
          <Download aria-hidden="true" className="size-4" />
          Save
        </button>
      </div>

      {printSrc && <PrintSheet src={printSrc} onDone={() => setPrintSrc(null)} />}
    </div>
  )
}

/** True once the element has scrolled up and out of view. */
function useScrolledPast(ref: React.RefObject<HTMLElement | null>) {
  const [past, setPast] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return past
}

/** Puts the picture alone on the page and opens the print dialog. */
function PrintSheet({ src, onDone }: { src: string; onDone: () => void }) {
  React.useEffect(() => {
    const after = () => {
      URL.revokeObjectURL(src)
      onDone()
    }
    window.addEventListener("afterprint", after, { once: true })
    return () => window.removeEventListener("afterprint", after)
  }, [src, onDone])

  // Straight into <body>, outside everything print hides.
  return createPortal(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" onLoad={() => window.print()} className="print-sheet hidden" />,
    document.body
  )
}
