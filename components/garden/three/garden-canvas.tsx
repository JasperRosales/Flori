"use client"

import { useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Color, DirectionalLight, Fog, HemisphereLight, PCFShadowMap, Vector3 } from "three"

import { gardenStore } from "@/lib/garden/store"
import { Beds } from "./beds"
import { Bouquet } from "./bouquet"
import { CameraRig } from "./camera-rig"
import { runtime } from "./kit"
import { lights, sky, windTime } from "./materials"
import {
  BenchSet,
  Butterflies,
  Fireflies,
  Gate,
  Ground,
  Hedge,
  Lanterns,
  LawnTufts,
  Moon,
  Sky,
  Sundial,
  Trees,
} from "./scenery"

// Read before the first frame so the camera knows whether to fly in.
if (typeof window !== "undefined") {
  runtime.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  runtime.night = gardenStore.get().night ? 1 : 0
  // Phones and tablets: lower resolution, no point lights.
  runtime.lite = window.matchMedia("(pointer: coarse)").matches
}

const c = {
  sunDay: new Color(lights.day.sun),
  sunNight: new Color(lights.night.sun),
  hemiSkyDay: new Color(lights.day.hemiSky),
  hemiSkyNight: new Color(lights.night.hemiSky),
  hemiGroundDay: new Color(lights.day.hemiGround),
  hemiGroundNight: new Color(lights.night.hemiGround),
  fogDay: new Color(sky.day.fog),
  fogNight: new Color(sky.night.fog),
}
const sunDayDir = new Vector3(-7, 13, 8)
const moonDir = new Vector3(9, 9, -12)

/** Sun by day, moon by night; eases whenever the theme flips. */
function Lighting() {
  const sun = useRef<DirectionalLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const scene = useThree((s) => s.scene)
  const frames = useRef(0)

  useFrame(({ clock, gl }, dt) => {
    const t = clock.elapsedTime
    if (frames.current < 10) frames.current++
    if (runtime.start < 0 && frames.current > 2) {
      runtime.start = t
      gardenStore.set({ ready: true })
    }
    windTime.value = runtime.reduced ? 0 : t

    const goal = gardenStore.get().night ? 1 : 0
    // Snap before the scene is shown; ease once it is on screen.
    const k = runtime.reduced || frames.current < 3 ? 1 : 1 - Math.exp(-2.2 * Math.min(dt, 0.1))
    const before = runtime.night
    runtime.night += (goal - runtime.night) * k
    if (Math.abs(goal - runtime.night) < 0.001) runtime.night = goal
    const n = runtime.night
    // The sun moves with the day/night mix, so its shadows must too.
    if (n !== before || frames.current < 10) gl.shadowMap.needsUpdate = true

    if (sun.current) {
      sun.current.color.copy(c.sunDay).lerp(c.sunNight, n)
      sun.current.intensity = lights.day.sunIntensity + (lights.night.sunIntensity - lights.day.sunIntensity) * n
      sun.current.position.copy(sunDayDir).lerp(moonDir, n)
    }
    if (hemi.current) {
      hemi.current.color.copy(c.hemiSkyDay).lerp(c.hemiSkyNight, n)
      hemi.current.groundColor.copy(c.hemiGroundDay).lerp(c.hemiGroundNight, n)
      hemi.current.intensity = lights.day.hemi + (lights.night.hemi - lights.day.hemi) * n
    }
    const fog = scene.fog as Fog | null
    fog?.color.copy(c.fogDay).lerp(c.fogNight, n)
  })

  return (
    <>
      <hemisphereLight ref={hemi} args={[lights.day.hemiSky, lights.day.hemiGround, lights.day.hemi]} />
      <directionalLight
        ref={sun}
        position={sunDayDir.toArray()}
        intensity={lights.day.sunIntensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={45}
      />
      {/* Warm fill at the gate and over the plaza, mostly for night.
          Every point light costs every pixel, so phones go without. */}
      {!runtime.lite && <NightLamp position={[0, 2.2, 6.2]} />}
      {!runtime.lite && <NightLamp position={[0, 1.8, 0.6]} />}
    </>
  )
}

function NightLamp({ position }: { position: [number, number, number] }) {
  const light = useRef<import("three").PointLight>(null)
  useFrame(() => {
    if (light.current) light.current.intensity = 3.2 * runtime.night
  })
  return <pointLight ref={light} position={position} color="#ffc47e" distance={7} decay={1.6} intensity={0} />
}

/**
 * Steps the resolution down while the device can't keep up, so a slow
 * phone trades sharpness for a smooth garden. It never steps back up.
 */
function AdaptiveResolution({ dpr, onChange }: { dpr: number; onChange: (dpr: number) => void }) {
  const sample = useRef({ time: 0, frames: 0, slow: 0 })
  useFrame((_, dt) => {
    if (runtime.start < 0 || dpr <= 1) return
    const s = sample.current
    // A frame this long means the tab was hidden, not that it is slow.
    if (dt > 1) {
      s.time = s.frames = 0
      return
    }
    s.time += dt
    s.frames++
    if (s.time < 1.5) return
    const fps = s.frames / s.time
    s.time = s.frames = 0
    s.slow = fps < 45 ? s.slow + 1 : 0
    if (s.slow >= 2) {
      s.slow = 0
      onChange(Math.max(1, Math.round((dpr - 0.25) * 4) / 4))
    }
  })
  return null
}

// Kept outside the component: R3F re-applies these whenever they change.
const camera = { fov: 38, position: [9, 15, 26] as [number, number, number], near: 0.05, far: 160 }
const gl = { antialias: true, powerPreference: "high-performance" as const }
/** Shadows are redrawn only when something that casts them moves. */
const shadows = { type: PCFShadowMap, autoUpdate: false }

export default function GardenCanvas() {
  const [dpr, setDpr] = useState(() =>
    Math.min(Math.max(window.devicePixelRatio || 1, 1), runtime.lite ? 1.5 : 1.75)
  )
  return (
    <Canvas shadows={shadows} dpr={dpr} gl={gl} camera={camera} fallback={null}>
      <AdaptiveResolution dpr={dpr} onChange={setDpr} />
      <fog attach="fog" args={[sky.day.fog, 16, 48]} />
      <Lighting />
      <CameraRig />
      <Sky />
      <Moon />
      <Ground />
      <Hedge />
      <Trees />
      <LawnTufts />
      <Gate />
      <Lanterns />
      <Sundial />
      <BenchSet />
      <Bouquet />
      <Beds />
      <Butterflies />
      <Fireflies />
    </Canvas>
  )
}
