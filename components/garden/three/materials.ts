import {
  Color,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Material,
} from "three"

/**
 * Scene colours, keyed to Flori's tokens (app/globals.css): sage greens,
 * warm sand and clay. Light theme is a soft afternoon; dark theme is a
 * moonlit night with lanterns.
 */
export const sky = {
  day: { top: "#a8c3c4", horizon: "#f0e5d7", fog: "#ebdfd0" },
  night: { top: "#0d121a", horizon: "#2d2729", fog: "#221d1c" },
}

export const lights = {
  day: {
    sun: "#fff0da",
    sunIntensity: 2.7,
    hemiSky: "#e3ece6",
    hemiGround: "#8c7a5c",
    hemi: 1.15,
  },
  night: {
    sun: "#9db4d8",
    sunIntensity: 0.55,
    hemiSky: "#3b4a66",
    hemiGround: "#1a1512",
    hemi: 0.42,
  },
}

export const tones = {
  grass: "#86a072",
  grassDeep: "#6e8b5c",
  hedge: "#4f6c4f",
  leaf: "#5d7d52",
  leafLight: "#7c9a62",
  gravel: "#d9c8b1",
  stone: "#d3c7b7",
  stoneDark: "#a8998a",
  wood: "#8f6d58",
  woodDark: "#6a4f3f",
  soil: "#6c5242",
  frame: "#f3efe9",
  clay: "#c07a50",
  bark: "#6f5a4a",
  birch: "#e9e4dc",
}

const std = (color: string, roughness = 0.85, metalness = 0) =>
  new MeshStandardMaterial({ color, roughness, metalness })

export const materials = {
  grass: std(tones.grass, 1),
  gravel: std(tones.gravel, 1),
  stone: std(tones.stone, 0.9),
  stoneDark: std(tones.stoneDark, 0.9),
  wood: std(tones.wood, 0.8),
  woodDark: std(tones.woodDark, 0.85),
  soil: std(tones.soil, 1),
  frame: std(tones.frame, 0.6),
  clay: std(tones.clay, 0.9),
  bark: std(tones.bark, 0.95),
  birch: std(tones.birch, 0.9),
  metal: std("#4a4744", 0.45, 0.7),
  water: new MeshStandardMaterial({
    color: "#7fa3a4",
    roughness: 0.08,
    metalness: 0.2,
    transparent: true,
    opacity: 0.85,
  }),
  glass: new MeshStandardMaterial({
    color: "#e4f1ec",
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: DoubleSide,
  }),
  /** Lantern glass. Emissive is driven by the day/night mix. */
  lamp: new MeshStandardMaterial({
    color: "#fff4dc",
    emissive: new Color("#ffc874"),
    emissiveIntensity: 0,
    roughness: 0.4,
  }),
  hidden: new MeshBasicMaterial({ visible: false }),
}

/* ------------------------------------------------------------------ */
/* Wind: plants sway in the vertex shader, more the higher they reach  */
/* ------------------------------------------------------------------ */

export const windTime = { value: 0 }

const swayChunk = /* glsl */ `
  vec4 mvPosition = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    mvPosition = instanceMatrix * mvPosition;
  #endif
  {
    float swayH = max( mvPosition.y, 0.0 );
    vec4 swayW = modelMatrix * mvPosition;
    float swayK = uWind * swayH * swayH;
    mvPosition.x += sin( uTime * 1.3 + swayW.x * 0.9 + swayW.z * 0.4 ) * swayK;
    mvPosition.z += sin( uTime * 1.05 + swayW.z * 0.8 + 1.7 ) * swayK * 0.6;
  }
  mvPosition = modelViewMatrix * mvPosition;
  gl_Position = projectionMatrix * mvPosition;
`

/** Make a material sway in the wind. `strength` is metres per metre². */
export function sway<T extends Material>(material: T, strength = 0.05): T {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windTime
    shader.uniforms.uWind = { value: strength }
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uTime;\nuniform float uWind;"
      )
      .replace("#include <project_vertex>", swayChunk)
  }
  material.customProgramCacheKey = () => `sway-${strength}`
  return material
}

/** White base so per-instance colours show true. */
export const plant = {
  stem: sway(std("#6f8f57", 0.9), 0.05),
  leaf: sway(
    new MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: DoubleSide }),
    0.05
  ),
  petal: sway(
    new MeshStandardMaterial({ color: "#ffffff", roughness: 0.65, side: DoubleSide }),
    0.05
  ),
  center: sway(std("#ffffff", 0.9), 0.05),
  bush: sway(std("#ffffff", 0.95), 0.025),
  grass: sway(std("#ffffff", 1), 0.12),
  hedge: std(tones.hedge, 1),
  canopy: sway(std("#ffffff", 0.95), 0.006),
  trunk: sway(std("#ffffff", 0.95), 0.006),
  dot: sway(std("#ffffff", 0.7), 0.025),
  /** For things fixed to structures: the arch roses, the bouquet. */
  petalStill: new MeshStandardMaterial({ color: "#ffffff", roughness: 0.65, side: DoubleSide }),
  leafStill: new MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: DoubleSide }),
  still: std("#ffffff", 0.9),
}
