"use client"

import { useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import { useTheme } from "next-themes"
import { Move3d, MousePointerClick, X } from "lucide-react"

import { flowerCategories } from "@/lib/flowers"
import { getShot, sectionIds, shots, type SectionId } from "@/lib/garden/shots"
import { activeShotId, gardenStore, useGarden } from "@/lib/garden/store"
import { cn } from "@/lib/utils"

const GardenCanvas = dynamic(() => import("./three/garden-canvas"), {
  ssr: false,
  loading: () => null,
})

/* ------------------------------------------------------------------ */
/* Backdrop: the WebGL garden, fixed behind the page                    */
/* ------------------------------------------------------------------ */

function Backdrop() {
  const ready = useGarden((s) => s.ready)
  const freeLook = useGarden((s) => s.freeLook)
  return (
    <div aria-hidden className="fixed inset-0 z-0">
      {/* Shown before WebGL is up, and if it never comes up. */}
      <div className="garden-fallback absolute inset-0" />
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-1000",
          ready ? "opacity-100" : "opacity-0",
          freeLook ? "cursor-grab active:cursor-grabbing" : ""
        )}
      >
        <GardenCanvas />
      </div>
      {/* Keeps panel text readable where it overlaps the scene. */}
      <div
        className={cn(
          "garden-scrim pointer-events-none absolute inset-0 transition-opacity duration-500",
          freeLook && "opacity-0"
        )}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Camera switcher                                                      */
/* ------------------------------------------------------------------ */

function CamButton({ shot, active }: { shot: (typeof shots)[number]; active: boolean }) {
  return (
    <button
      type="button"
      data-cam={shot.id}
      onClick={() => gardenStore.goTo(shot.id)}
      aria-current={active ? "true" : undefined}
      aria-label={`${shot.label}, camera ${shot.cam}: ${shot.shotName}`}
      className={cn(
        "group/cam flex h-9 shrink-0 items-center gap-2 rounded-xl pr-3 pl-1.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-lg font-mono text-[11px] transition-colors",
          active
            ? "bg-primary-foreground/20 text-primary-foreground"
            : "bg-muted text-muted-foreground group-hover/cam:bg-background"
        )}
      >
        {shot.cam % 10}
      </span>
      <span className="font-medium whitespace-nowrap">{shot.label}</span>
    </button>
  )
}

function CamRail() {
  const active = useGarden(activeShotId)
  const strip = useRef<HTMLDivElement>(null)

  // Keep the live camera visible when the bar scrolls (phones).
  useEffect(() => {
    const el = strip.current
    const chip = el?.querySelector<HTMLElement>(`[data-cam="${active}"]`)
    if (!el || !chip || el.scrollWidth <= el.clientWidth) return
    const left = chip.offsetLeft - el.clientWidth / 2 + chip.clientWidth / 2
    el.scrollTo({ left, behavior: "smooth" })
  }, [active])

  return (
    <nav
      aria-label="Garden cameras"
      className="garden-rail fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom)] lg:inset-x-auto lg:bottom-5 lg:left-1/2 lg:w-max lg:max-w-[calc(100vw-2rem)] lg:-translate-x-1/2 lg:rounded-2xl"
    >
      <div className="flex items-center">
        <div ref={strip} className="scrollbar-hide flex gap-1 overflow-x-auto px-3 py-2 lg:px-1.5 lg:py-1.5">
          {shots.map((shot) => (
            <CamButton key={shot.id} shot={shot} active={shot.id === active} />
          ))}
        </div>
        <p className="hidden shrink-0 border-l border-border px-3 font-mono text-xs text-muted-foreground 2xl:block">
          Keys 1 to 0
        </p>
      </div>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Viewfinder overlay                                                   */
/* ------------------------------------------------------------------ */

function Corners() {
  const corner = "absolute size-6 border-foreground/30"
  return (
    <div aria-hidden className="pointer-events-none fixed inset-3 z-20 sm:inset-5">
      <span className={cn(corner, "top-0 left-0 rounded-tl-lg border-t-2 border-l-2")} />
      <span className={cn(corner, "top-0 right-0 rounded-tr-lg border-t-2 border-r-2")} />
      <span className={cn(corner, "bottom-14 left-0 rounded-bl-lg border-b-2 border-l-2 lg:bottom-0")} />
      <span className={cn(corner, "right-0 bottom-14 rounded-br-lg border-r-2 border-b-2 lg:bottom-0")} />
    </div>
  )
}

function Readout() {
  const active = useGarden(activeShotId)
  const freeLook = useGarden((s) => s.freeLook)
  const night = useGarden((s) => s.night)
  const shot = getShot(active)
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-[4.5rem] left-4 z-20 sm:left-6 lg:top-20 lg:right-10 lg:left-auto"
    >
      <p
        key={freeLook ? "free" : active}
        className="garden-chip flex animate-cut items-baseline gap-2.5 rounded-lg px-2.5 py-1"
      >
        <span className="font-mono text-xs font-semibold text-primary">
          {freeLook ? "Free look" : `CAM ${shot.cam % 10}`}
        </span>
        <span className="font-mono text-xs text-foreground/75">
          {freeLook ? "Drag to look around" : shot.shotName}
        </span>
        <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
          {night ? "Night" : "Day"}
        </span>
      </p>
    </div>
  )
}

function HoverTip() {
  const hovered = useGarden((s) => s.hovered)
  const tip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (tip.current) {
        tip.current.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`
      }
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  }, [])

  const shot = hovered ? getShot(hovered) : null
  const text = !shot
    ? ""
    : shot.bed && shot.bed !== "all"
      ? `Visit the ${shot.label} bed`
      : shot.id === "numbers"
        ? "Count the bouquet"
        : `Go to the ${shot.shotName.toLowerCase()}`
  return (
    <div
      ref={tip}
      aria-hidden
      className={cn(
        "garden-chip pointer-events-none fixed top-0 left-0 z-50 hidden rounded-lg px-2.5 py-1.5 text-sm shadow-lg transition-opacity [@media(pointer:fine)]:block",
        shot ? "opacity-100" : "opacity-0"
      )}
    >
      {shot && (
        <span className="flex items-center gap-2">
          <MousePointerClick className="size-3.5 text-primary" />
          {text}
        </span>
      )}
    </div>
  )
}

function FreeLookHint() {
  const freeLook = useGarden((s) => s.freeLook)
  if (!freeLook) return null
  return (
    <div className="fixed inset-x-0 bottom-20 z-40 flex justify-center px-4 lg:bottom-24">
      <div className="garden-chip flex max-w-md animate-cut items-center gap-3 rounded-2xl py-2 pr-2 pl-4 text-sm shadow-xl">
        <Move3d className="size-4 shrink-0 text-primary" />
        <p className="text-pretty text-foreground/85">
          Drag to look around the garden. Tap a bed, the sundial or the bouquet to open it.
        </p>
        <button
          type="button"
          onClick={() => gardenStore.set({ freeLook: false })}
          className="neu-control inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-secondary px-2.5 font-medium text-secondary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-4" />
          Exit
        </button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Wiring: scroll spy, anchors, keyboard, theme, free look              */
/* ------------------------------------------------------------------ */

function useGardenWiring() {
  const { resolvedTheme } = useTheme()

  // The theme toggle is also the garden's day/night switch.
  useEffect(() => {
    if (resolvedTheme) gardenStore.set({ night: resolvedTheme === "dark" })
  }, [resolvedTheme])

  // Deep link to a bed: /?bed=romance#garden
  useEffect(() => {
    const bed = new URLSearchParams(window.location.search).get("bed")
    const match = flowerCategories.find(
      (c) => c === bed || c.split(" ")[0] === bed
    )
    if (match) gardenStore.set({ bed: match })
  }, [])

  // Scroll spy: the section crossing the middle of the screen is live.
  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) gardenStore.spy(entry.target.id as SectionId)
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    )
    sections.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Mark the live section so its panel lights up.
  useEffect(() => {
    const mark = (id: string) => {
      document.querySelectorAll("[data-live]").forEach((el) => el.removeAttribute("data-live"))
      document.getElementById(id)?.setAttribute("data-live", "")
    }
    mark(gardenStore.get().section)
    return gardenStore.subscribe((s, prev) => {
      if (s.section !== prev.section) mark(s.section)
    })
  }, [])

  // Same-page anchors (#garden, /#garden) cut straight to the camera
  // instead of flying through every shot in between.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const link = (e.target as Element).closest?.("a[href*='#']") as HTMLAnchorElement | null
      if (!link) return
      const url = new URL(link.href, window.location.href)
      if (url.pathname !== window.location.pathname) return
      const id = url.hash.slice(1)
      if (!sectionIds.includes(id as SectionId)) return
      e.preventDefault()
      const section = id as SectionId
      gardenStore.goTo(section === "garden" ? activeShotFor("garden") : section)
    }
    document.addEventListener("click", click)
    return () => document.removeEventListener("click", click)
  }, [])

  // Keyboard: 1–9 and 0 switch cameras, F toggles free look, Esc leaves it.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const target = e.target as HTMLElement
      if (target.closest("input, textarea, select, [contenteditable], [role=dialog]")) return
      if (document.querySelector("[role=dialog]")) return
      if (/^[0-9]$/.test(e.key)) {
        const cam = e.key === "0" ? 10 : Number(e.key)
        const shot = shots.find((s) => s.cam === cam)
        if (shot) gardenStore.goTo(shot.id)
      } else if (e.key === "f" || e.key === "F") {
        gardenStore.set({ freeLook: !gardenStore.get().freeLook, hovered: null })
      } else if (e.key === "Escape" && gardenStore.get().freeLook) {
        gardenStore.set({ freeLook: false })
      }
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [])

  // Free look hides the page and locks scrolling. Leaving the page
  // (header links still work in free look) must undo all of that.
  useEffect(() => {
    const unsubscribe = gardenStore.subscribe((s, prev) => {
      if (s.freeLook === prev.freeLook) return
      const html = document.documentElement
      const content = document.getElementById("garden-content")
      if (s.freeLook) {
        html.setAttribute("data-freelook", "")
        content?.setAttribute("inert", "")
      } else {
        html.removeAttribute("data-freelook")
        content?.removeAttribute("inert")
      }
    })
    return () => {
      unsubscribe()
      gardenStore.set({ freeLook: false, hovered: null })
      document.documentElement.removeAttribute("data-freelook")
      document.body.style.cursor = ""
    }
  }, [])
}

/** The garden camera for a section, keeping the current bed filter. */
function activeShotFor(section: SectionId) {
  return activeShotId({ ...gardenStore.get(), section })
}

export function GardenStage() {
  useGardenWiring()

  return (
    <>
      <Backdrop />
      <Corners />
      <Readout />
      <HoverTip />
      <CamRail />
      <FreeLookHint />
    </>
  )
}
