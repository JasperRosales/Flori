"use client"

import { useEffect, useMemo, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { PerspectiveCamera, Vector3 } from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

import { shots } from "@/lib/garden/shots"
import { activeShotId, gardenStore } from "@/lib/garden/store"
import { getShot } from "@/lib/garden/shots"
import { runtime } from "./kit"

const desiredPos = new Vector3()
const desiredLook = new Vector3()
const shotPos = new Vector3()

/** Where the camera starts before it cranes down into the garden. */
const intro: [number, number, number] = [9, 15, 26]

/**
 * Flies the camera between shots. Normal mode: eases toward the live
 * shot, with a little pointer parallax and a slow drift. Free look: hands
 * the camera to OrbitControls so the viewer can wander the garden.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const gl = useThree((s) => s.gl)
  const size = useThree((s) => s.size)

  const look = useMemo(() => new Vector3(...shots[0].target), [])
  const offset = useRef({ x: 0, y: 0 })
  const pointer = useRef({ x: 0, y: 0 })
  const controls = useMemo(() => {
    const c = new OrbitControls(camera)
    c.enableDamping = true
    c.dampingFactor = 0.08
    c.enablePan = false
    c.minDistance = 0.8
    c.maxDistance = 22
    c.maxPolarAngle = Math.PI * 0.47
    c.rotateSpeed = 0.6
    c.enabled = false
    return c
  }, [camera])

  // Start high and crane down, unless motion is reduced.
  useEffect(() => {
    const first = getShot(activeShotId())
    if (runtime.reduced) camera.position.set(...first.position)
    else camera.position.set(...intro)
    look.set(...first.target)
    camera.lookAt(look)
  }, [camera, look])

  useEffect(() => {
    const unsubscribe = gardenStore.subscribe((s, prev) => {
      if (s.freeLook === prev.freeLook) return
      if (s.freeLook) {
        controls.target.copy(look)
        controls.connect(gl.domElement)
        controls.enabled = true
      } else {
        controls.enabled = false
        controls.disconnect()
      }
    })
    return () => {
      unsubscribe()
      controls.dispose()
    }
  }, [controls, gl, look])

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  }, [])

  // Wider lens on portrait screens so close-ups still fit.
  const get = useThree((s) => s.get)
  useEffect(() => {
    const aspect = size.width / size.height
    const lens = get().camera as PerspectiveCamera
    lens.fov = aspect < 1 ? 54 : aspect < 1.4 ? 46 : 38
    lens.updateProjectionMatrix()
  }, [get, size])

  useFrame(({ clock }, dt) => {
    const state = gardenStore.get()
    const step = Math.min(dt, 0.1)
    const ease = runtime.reduced ? 1 : 1 - Math.exp(-2.1 * step)

    // Shift the frame so the subject sits beside the page panel:
    // right of it on desktop, above it on phones.
    const { width: w, height: h } = size
    const aspect = w / h
    const wantX = state.freeLook ? 0 : w >= 1024 ? -0.2 * w : 0
    const wantY = state.freeLook ? 0 : w < 1024 ? (aspect < 1 ? 0.2 : 0.14) * h : 0
    const k = runtime.reduced ? 1 : 1 - Math.exp(-4 * step)
    offset.current.x += (wantX - offset.current.x) * k
    offset.current.y += (wantY - offset.current.y) * k
    camera.setViewOffset(w, h, offset.current.x, offset.current.y, w, h)

    if (state.freeLook) {
      controls.update(step)
      look.copy(controls.target)
      return
    }

    const shot = getShot(activeShotId(state))
    desiredLook.set(...shot.target)
    shotPos.set(...shot.position)

    // Pull back on narrow screens so the subject still fits the frame.
    const pull =
      aspect < 1
        ? (shot.mobilePull ?? Math.min(1.7, 0.8 / aspect))
        : aspect < 1.4
          ? 1.15
          : 1
    desiredPos.copy(shotPos).sub(desiredLook).multiplyScalar(pull).add(desiredLook)

    if (!runtime.reduced) {
      const distance = desiredPos.distanceTo(desiredLook)
      const t = clock.elapsedTime
      desiredPos.x += pointer.current.x * 0.045 * distance + Math.sin(t * 0.4) * 0.008 * distance
      desiredPos.y += -pointer.current.y * 0.025 * distance + Math.sin(t * 0.31) * 0.005 * distance
    }

    if (runtime.start < 0 && !runtime.reduced) return
    camera.position.lerp(desiredPos, ease)
    look.lerp(desiredLook, ease)
    camera.lookAt(look)
  })

  return null
}
