"use client"

import { useSyncExternalStore } from "react"

import {
  getShot,
  sectionIds,
  shotFor,
  type BedFilter,
  type SectionId,
} from "./shots"

/**
 * Tiny external store shared by the page (scroll position, camera
 * buttons, the garden search) and the WebGL garden (camera moves, hover,
 * the bouquet). The 3D side reads it every frame via `gardenStore.get()`
 * so it never causes React re-renders.
 */
export type CountList = "universal" | "rose"

export type GardenState = {
  /** Page section crossing the middle of the screen. */
  section: SectionId
  /** Garden bed filter. Doubles as the garden section's camera. */
  bed: BedFilter
  /** The stem count shown in the bouquet. */
  countList: CountList
  count: string
  /** Free look: page content is hidden and the viewer orbits the garden. */
  freeLook: boolean
  /** Shot id of whatever is under the pointer in the 3D scene. */
  hovered: string | null
  /** The WebGL scene has mounted and drawn its first frame. */
  ready: boolean
  /** Dark theme: the garden is lit by the moon and lanterns. */
  night: boolean
}

type Listener = (state: GardenState, prev: GardenState) => void

let state: GardenState = {
  section: "home",
  bed: "all",
  countList: "universal",
  count: "3",
  freeLook: false,
  hovered: null,
  ready: false,
  night: false,
}

const listeners = new Set<Listener>()

/** While a camera button scroll is in flight, ignore scroll-spy updates. */
let lockUntil = 0
let releaseJump: AbortController | null = null

/** The section crossing the vertical middle of the viewport. */
function sectionAtCenter(): SectionId | null {
  const mid = window.innerHeight / 2
  for (const id of sectionIds) {
    const rect = document.getElementById(id)?.getBoundingClientRect()
    if (rect && rect.top <= mid && rect.bottom > mid) return id
  }
  return null
}

export const gardenStore = {
  get: () => state,
  set(patch: Partial<GardenState>) {
    const prev = state
    const next = { ...state, ...patch }
    if ((Object.keys(next) as (keyof GardenState)[]).every((k) => next[k] === prev[k])) {
      return
    }
    state = next
    listeners.forEach((listener) => listener(state, prev))
  },
  subscribe(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  /** Called by the scroll spy. Skipped while a jump is scrolling. */
  spy(id: SectionId) {
    if (performance.now() < lockUntil) return
    gardenStore.set({ section: id })
  },
  /** Cut to a camera and scroll its section into view. */
  goTo(shotId: string) {
    const shot = getShot(shotId)
    const el = document.getElementById(shot.section)
    if (!el) return
    const patch: Partial<GardenState> = {
      section: shot.section,
      freeLook: false,
      hovered: null,
    }
    if (shot.bed) patch.bed = shot.bed

    // Already reading this section: change the camera, keep the scroll.
    const rect = el.getBoundingClientRect()
    const inView = rect.top <= window.innerHeight / 2 && rect.bottom > window.innerHeight / 2
    if (inView && state.section === shot.section && !state.freeLook) {
      gardenStore.set(patch)
      return
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    releaseJump?.abort()
    const jump = new AbortController()
    releaseJump = jump
    lockUntil = Infinity
    gardenStore.set(patch)
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })

    const release = () => {
      if (jump.signal.aborted) return
      jump.abort()
      lockUntil = 0
      const centered = sectionAtCenter()
      if (centered) gardenStore.set({ section: centered })
    }

    // Wait for the scroll to settle. `scrollend` is not trusted here: a
    // smooth scroll this jump interrupted can fire one late and release
    // the new jump before it has moved.
    const started = performance.now()
    let lastY = window.scrollY
    let still = 0
    const settle = () => {
      if (jump.signal.aborted) return
      const y = window.scrollY
      still = Math.abs(y - lastY) < 1 ? still + 1 : 0
      lastY = y
      const age = performance.now() - started
      if ((still >= 6 && age > 250) || age > 4000) release()
      else requestAnimationFrame(settle)
    }
    requestAnimationFrame(settle)
    // rAF pauses in background tabs.
    window.setTimeout(release, 4500)
  },
}

/** Id of the live camera. */
export function activeShotId(s: GardenState = state) {
  return shotFor(s.section, s.bed).id
}

const serverSnapshot = state

export function useGarden<T>(selector: (state: GardenState) => T): T {
  return useSyncExternalStore(
    gardenStore.subscribe,
    () => selector(gardenStore.get()),
    () => selector(serverSnapshot)
  )
}
