"use client"

import { useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Color, DirectionalLight, Fog, HemisphereLight, Vector3 } from "three"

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

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    if (runtime.start < 0 && ++frames.current > 2) {
      runtime.start = t
      gardenStore.set({ ready: true })
    }
    windTime.value = runtime.reduced ? 0 : t

    const goal = gardenStore.get().night ? 1 : 0
    // Snap before the scene is shown; ease once it is on screen.
    const k = runtime.reduced || frames.current < 3 ? 1 : 1 - Math.exp(-2.2 * Math.min(dt, 0.1))
    runtime.night += (goal - runtime.night) * k
    if (Math.abs(goal - runtime.night) < 0.001) runtime.night = goal
    const n = runtime.night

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
      {/* Warm fill at the gate and over the plaza, mostly for night. */}
      <NightLamp position={[0, 2.2, 6.2]} />
      <NightLamp position={[0, 1.8, 0.6]} />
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

export default function GardenCanvas() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 38, position: [9, 15, 26], near: 0.05, far: 160 }}
      fallback={null}
    >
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
