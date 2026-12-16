import { SiteLink, SiteText, siteFont } from '../studio/siteSettings'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { useSite } from '../context/SiteContext'
import { createHeroRibbon } from './heroRibbon'

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v)
const lerp = (a, b, t) => a + (b - a) * t
const WORDMARK = 'Bombay Bug'
const HERO_HIDE_PROGRESS = 0.36
const HORIZON_GLOW_STRENGTH = 0.65 * 1.2
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}
const easeInOutCubic = (t) => {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}
function ellipse(path, x, y, rx, ry) {
  // Cubics meet at exact endpoints so extrusion never bevels a sliver at the seam.
  const dx = rx * 0.55228475
  const dy = ry * 0.55228475
  path.moveTo(x, y + ry)
  path.bezierCurveTo(x + dx, y + ry, x + rx, y + dy, x + rx, y)
  path.bezierCurveTo(x + rx, y - dy, x + dx, y - ry, x, y - ry)
  path.bezierCurveTo(x - dx, y - ry, x - rx, y - dy, x - rx, y)
  path.bezierCurveTo(x - rx, y + dy, x - dx, y + ry, x, y + ry)
  path.closePath()
  return path
}

function buildGlyphMesh(ch, material, geometriesToDispose) {
  const extrude = {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.03,
    bevelSegments: 6,
    curveSegments: 18,
  }
  const grp = new THREE.Group()

  const addShape = (shape) => {
    const g = new THREE.ExtrudeGeometry(shape, extrude)
    const faceNormals = g.getAttribute('normal')
    toCreasedNormals(g, Math.PI / 5)
    const normals = g.getAttribute('normal')
    // The sidewalls share smooth shading, while the front and back stay planar.
    for (const { start, count, materialIndex } of g.groups) {
      if (materialIndex === 0) {
        normals.array.set(faceNormals.array.subarray(start * 3, (start + count) * 3), start * 3)
      }
    }
    g.translate(0, 0, -0.17)
    geometriesToDispose.push(g)
    const m = new THREE.Mesh(g, material)
    grp.add(m)
  }

  const t = 0.21

  if (ch === 'o') {
    const rOut = 0.56
    const rIn = rOut - t
    const shape = ellipse(new THREE.Shape(), 0, rOut, rOut, rOut)
    shape.holes.push(ellipse(new THREE.Path(), 0, rOut, rIn, rIn))
    addShape(shape)
    return { mesh: grp, width: 1.16, oCenterY: rOut, innerRadius: rIn }
  }

  if (ch === 'B') {
    const shape = new THREE.Shape()
    shape.moveTo(-0.48, 0.07)
    shape.lineTo(-0.48, 1.59)
    shape.quadraticCurveTo(-0.48, 1.66, -0.40, 1.66)
    shape.lineTo(0.04, 1.66)
    shape.bezierCurveTo(0.56, 1.66, 0.68, 1.09, 0.29, 0.89)
    shape.bezierCurveTo(0.73, 0.70, 0.63, 0, 0.08, 0)
    shape.lineTo(-0.40, 0)
    shape.quadraticCurveTo(-0.48, 0, -0.48, 0.07)
    for (const [x, y, rx, ry] of [[-0.015, 1.225, 0.24, 0.215], [0.025, 0.45, 0.28, 0.225]]) {
      shape.holes.push(ellipse(new THREE.Path(), x, y, rx, ry))
    }
    addShape(shape)
    return { mesh: grp, width: 1.18 }
  }

  if (ch === 'b') {
    const shape = new THREE.Shape()
    shape.moveTo(-0.545, 0.09)
    shape.lineTo(-0.545, 1.56)
    shape.quadraticCurveTo(-0.545, 1.66, -0.44, 1.66)
    shape.quadraticCurveTo(-0.335, 1.66, -0.335, 1.56)
    shape.lineTo(-0.335, 0.96)
    shape.bezierCurveTo(-0.235, 1.04, -0.125, 1.08, 0.02, 1.08)
    shape.bezierCurveTo(0.315, 1.08, 0.56, 0.84, 0.56, 0.54)
    shape.bezierCurveTo(0.56, 0.24, 0.315, 0, 0.02, 0)
    shape.bezierCurveTo(-0.115, 0, -0.24, 0.04, -0.335, 0.13)
    shape.quadraticCurveTo(-0.34, 0, -0.44, 0)
    shape.quadraticCurveTo(-0.545, 0, -0.545, 0.09)
    shape.closePath()
    shape.holes.push(ellipse(new THREE.Path(), 0.02, 0.54, 0.33, 0.33))
    addShape(shape)
    return { mesh: grp, width: 1.18 }
  }

  if (ch === 'a') {
    const shape = new THREE.Shape()
    shape.moveTo(0.30, 0.96)
    shape.quadraticCurveTo(0.31, 1.06, 0.405, 1.06)
    shape.quadraticCurveTo(0.51, 1.06, 0.51, 0.96)
    shape.lineTo(0.51, 0.105)
    shape.quadraticCurveTo(0.51, 0, 0.405, 0)
    shape.quadraticCurveTo(0.31, 0, 0.30, 0.105)
    shape.bezierCurveTo(-0.045, -0.163, -0.55, 0.11, -0.55, 0.53)
    shape.bezierCurveTo(-0.55, 0.95, -0.045, 1.223, 0.30, 0.96)
    shape.closePath()
    shape.holes.push(ellipse(new THREE.Path(), -0.02, 0.53, 0.32, 0.32))
    addShape(shape)
    return { mesh: grp, width: 1.14 }
  }

  if (ch === 'u') {
    const shape = new THREE.Shape()
    shape.moveTo(-0.52, 1.015)
    shape.lineTo(-0.52, 0.52)
    shape.bezierCurveTo(-0.52, 0.233, -0.287, 0, 0, 0)
    shape.bezierCurveTo(0.287, 0, 0.52, 0.233, 0.52, 0.52)
    shape.lineTo(0.52, 1.015)
    shape.quadraticCurveTo(0.52, 1.12, 0.415, 1.12)
    shape.quadraticCurveTo(0.31, 1.12, 0.31, 1.015)
    shape.lineTo(0.31, 0.52)
    shape.bezierCurveTo(0.31, 0.349, 0.171, 0.21, 0, 0.21)
    shape.bezierCurveTo(-0.171, 0.21, -0.31, 0.349, -0.31, 0.52)
    shape.lineTo(-0.31, 1.015)
    shape.quadraticCurveTo(-0.31, 1.12, -0.415, 1.12)
    shape.quadraticCurveTo(-0.52, 1.12, -0.52, 1.015)
    shape.closePath()
    addShape(shape)
    return { mesh: grp, width: 1.12 }
  }

  if (ch === 'm') {
    const shape = new THREE.Shape()
    shape.moveTo(-0.64, 0)
    shape.lineTo(-0.64, 0.72)
    shape.bezierCurveTo(-0.64, 1.08, -0.24, 1.22, 0, 0.96)
    shape.bezierCurveTo(0.24, 1.22, 0.64, 1.08, 0.64, 0.72)
    shape.lineTo(0.64, 0)
    shape.lineTo(0.43, 0)
    shape.lineTo(0.43, 0.72)
    shape.bezierCurveTo(0.43, 0.93, 0.105, 0.93, 0.105, 0.72)
    shape.lineTo(0.105, 0)
    shape.lineTo(-0.105, 0)
    shape.lineTo(-0.105, 0.72)
    shape.bezierCurveTo(-0.105, 0.93, -0.43, 0.93, -0.43, 0.72)
    shape.lineTo(-0.43, 0)
    shape.closePath()
    addShape(shape)
    return { mesh: grp, width: 1.44 }
  }

  if (ch === 'y') {
    const shape = new THREE.Shape()
    shape.moveTo(-0.46, 1.02)
    shape.lineTo(-0.46, 0.78)
    shape.bezierCurveTo(-0.46, 0.55, -0.32, 0.40, -0.155, 0.34)
    shape.quadraticCurveTo(-0.105, 0.32, -0.105, 0.265)
    shape.lineTo(-0.105, 0)
    shape.lineTo(0.105, 0)
    shape.lineTo(0.105, 0.265)
    shape.quadraticCurveTo(0.105, 0.32, 0.155, 0.34)
    shape.bezierCurveTo(0.32, 0.40, 0.46, 0.55, 0.46, 0.78)
    shape.lineTo(0.46, 1.02)
    shape.quadraticCurveTo(0.46, 1.12, 0.355, 1.12)
    shape.quadraticCurveTo(0.25, 1.12, 0.25, 1.02)
    shape.lineTo(0.25, 0.78)
    shape.bezierCurveTo(0.25, 0.635, 0.14, 0.53, 0, 0.53)
    shape.bezierCurveTo(-0.14, 0.53, -0.25, 0.635, -0.25, 0.78)
    shape.lineTo(-0.25, 1.02)
    shape.quadraticCurveTo(-0.25, 1.12, -0.355, 1.12)
    shape.quadraticCurveTo(-0.46, 1.12, -0.46, 1.02)
    shape.closePath()
    addShape(shape)
    return { mesh: grp, width: 1.04 }
  }

  if (ch === 'g') {
    const shape = new THREE.Shape()
    shape.moveTo(0.29, 1.14)
    shape.quadraticCurveTo(0.29, 1.22, 0.36, 1.22)
    shape.lineTo(0.44, 1.22)
    shape.quadraticCurveTo(0.51, 1.22, 0.51, 1.15)
    shape.lineTo(0.51, 0.47)
    shape.bezierCurveTo(0.51, 0.04, 0.18, -0.13, -0.23, 0.06)
    shape.quadraticCurveTo(-0.37, 0.12, -0.45, 0.22)
    shape.quadraticCurveTo(-0.50, 0.28, -0.44, 0.33)
    shape.quadraticCurveTo(-0.38, 0.40, -0.32, 0.35)
    shape.bezierCurveTo(-0.08, 0.14, 0.23, 0.14, 0.29, 0.46)
    shape.bezierCurveTo(-0.04, 0.19, -0.53, 0.43, -0.53, 0.80)
    shape.bezierCurveTo(-0.53, 1.23, -0.04, 1.39, 0.29, 1.14)
    shape.closePath()
    const counter = new THREE.Path()
    counter.moveTo(-0.025, 1.075)
    counter.bezierCurveTo(0.14, 1.075, 0.275, 0.952, 0.275, 0.80)
    counter.bezierCurveTo(0.275, 0.648, 0.14, 0.525, -0.025, 0.525)
    counter.bezierCurveTo(-0.19, 0.525, -0.325, 0.648, -0.325, 0.80)
    counter.bezierCurveTo(-0.325, 0.952, -0.19, 1.075, -0.025, 1.075)
    counter.closePath()
    shape.holes.push(counter)
    addShape(shape)
    return { mesh: grp, width: 1.18 }
  }

  const fallback = new THREE.BoxGeometry(0.6, 1.0, 0.34)
  geometriesToDispose.push(fallback)
  grp.add(new THREE.Mesh(fallback, material))
  return { mesh: grp, width: 0.8 }
}

function createWordmarkFloor(geometry) {
  const floor = new Reflector(geometry, {
    clipBias: 0.0001,
    multisample: 0,
    shader: {
      uniforms: {
        ...Reflector.ReflectorShader.uniforms,
        texelSize: { value: new THREE.Vector2() },
        strength: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform mat4 textureMatrix;
        varying vec4 vReflection;
        varying vec3 vWorldPosition;

        void main() {
          vReflection = textureMatrix * vec4(position, 1.0);
          vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform vec2 texelSize;
        uniform float strength;
        varying vec4 vReflection;
        varying vec3 vWorldPosition;

        void main() {
          vec2 uv = vReflection.xy / vReflection.w;
          float distanceFade = smoothstep(0.0, 9.0, vWorldPosition.z);
          vec2 blur = texelSize * mix(0.45, 3.0, distanceFade);
          vec3 reflected = texture2D(tDiffuse, uv).rgb * 0.4
            + texture2D(tDiffuse, uv + vec2(blur.x, 0.0)).rgb * 0.15
            + texture2D(tDiffuse, uv - vec2(blur.x, 0.0)).rgb * 0.15
            + texture2D(tDiffuse, uv + vec2(0.0, blur.y)).rgb * 0.15
            + texture2D(tDiffuse, uv - vec2(0.0, blur.y)).rgb * 0.15;
          float floorFade = smoothstep(-2.0, -0.4, vWorldPosition.z) * (1.0 - distanceFade);
          float facing = clamp(normalize(cameraPosition - vWorldPosition).y, 0.0, 1.0);
          float grazing = pow(1.0 - facing, 5.0);
          gl_FragColor = vec4(reflected * vec3(0.78, 0.95, 0.87),
            strength * floorFade * mix(0.27, 0.48, grazing));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    },
  })
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.035
  floor.material.transparent = true
  floor.material.depthWrite = false
  floor.renderOrder = -1
  return floor
}

function horizonGradient(ctx, width) {
  const gradient = ctx.createLinearGradient(0, 0, width, 0)
  gradient.addColorStop(0, 'rgba(245, 131, 105, 0)')
  gradient.addColorStop(0.30, '#ff9374')
  gradient.addColorStop(0.42, '#39bfb2')
  gradient.addColorStop(0.54, '#75ffd0')
  gradient.addColorStop(0.72, '#c9eb92')
  gradient.addColorStop(1, 'rgba(201, 235, 146, 0)')
  return gradient
}

function createHorizonTexture(profile) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = horizonGradient(ctx, canvas.width)
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const mask = ctx.createLinearGradient(0, 0, 0, canvas.height)
  profile.forEach(([position, alpha]) => mask.addColorStop(position, `rgba(255,255,255,${alpha})`))
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = mask
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export default function HeroNotiune() {
  const { heroPlay } = useSite()
  const [cityTimes, setCityTimes] = useState({})

  const wrapRef = useRef(null)
  const heroRef = useRef(null)
  const heroHeadRef = useRef(null)
  const heroBottomRef = useRef(null)
  const ribbonCanvasRef = useRef(null)
  const holdCueRef = useRef(null)
  const duskRef = useRef(null)
  const duskCanvasRef = useRef(null)
  const duskOverlayRef = useRef(null)
  const portalRef = useRef(null)

  useEffect(() => {
    document.body.classList.add('bb-has-notiune-landing')
    return () => {
      document.body.classList.remove('bb-has-notiune-landing')
    }
  }, [])

  useEffect(() => {
    const zones = [
      ['New York', 'America/New_York'],
      ['Buenos Aires', 'America/Argentina/Buenos_Aires'],
      ['London', 'Europe/London'],
      ['Sydney', 'Australia/Sydney'],
    ]
    const update = () => setCityTimes(Object.fromEntries(zones.map(([city, timeZone]) => [city,
      new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
    ])))
    update()
    const interval = window.setInterval(update, 60000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const wrap = wrapRef.current
    const heroEl = heroRef.current
    const ribbonCanvas = ribbonCanvasRef.current
    const duskEl = duskRef.current
    const duskCanvas = duskCanvasRef.current
    if (!wrap || !heroEl || !ribbonCanvas || !duskEl || !duskCanvas) return

    const isReducedMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const ribbon = createHeroRibbon(heroEl, ribbonCanvas, holdCueRef.current, isReducedMotion)
    let progress = 0
    let rafId = 0
    let lastFrame = performance.now()

    const getScrollProgress = (rect) => {
      const vh = window.innerHeight || 900
      const scrollable = Math.max(1, rect.height - vh)
      return clamp(-rect.top / scrollable, 0, 1)
    }

    // Stage 2 & 3: Three.js wordmark and "O" portal
    const geometriesToDispose = []
    const materialsToDispose = []
    const texturesToDispose = []
    const duskColor = new THREE.Color(0x041411)
    const portalColor = new THREE.Color(0x020b09)
    const clearColor = new THREE.Color()

    const duskState = {
      mode: 'none',
      renderer: null,
      scene: null,
      camera: null,
      letters: [],
      oTarget: { x: -2.2, y: 0.58, z: 0, innerRadius: 0.35 },
      oCoreMesh: null,
      beamMat: null,
      glowMat: null,
      floor: null,
      wordWidth: 12,
      baseZ: 15,
    }

    function initializeDusk() {
      try {
        const renderer = new THREE.WebGLRenderer({
          canvas: duskCanvas,
          antialias: window.innerWidth * window.innerHeight < 2000000,
          alpha: false,
          powerPreference: 'high-performance',
        })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5, Math.max(0.85, Math.sqrt(3000000 / (window.innerWidth * window.innerHeight)))))
        renderer.setClearColor(0x041411, 1)
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.08

        const scene = new THREE.Scene()
        scene.fog = new THREE.FogExp2(0x041411, 0.028)

        const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 120)
        camera.position.set(0, 0.72, 12)

        scene.add(new THREE.AmbientLight(0xdaf0e4, 0.75))
        const keyLight = new THREE.DirectionalLight(0xfffbf5, 1.18)
        keyLight.position.set(0.5, 4.2, 6.5)
        scene.add(keyLight)

        const coralRim = new THREE.PointLight(0xf58369, 2.6, 22)
        coralRim.position.set(-5.2, 0.85, 2.2)
        scene.add(coralRim)

        const mintCenter = new THREE.PointLight(0x14bc7e, 2.9, 20)
        mintCenter.position.set(0, 0.25, 2.6)
        scene.add(mintCenter)

        const limeRim = new THREE.PointLight(0xc7d993, 2.4, 22)
        limeRim.position.set(5.2, 0.85, 2.2)
        scene.add(limeRim)

        const horizonGroup = new THREE.Group()
        const beamTexture = createHorizonTexture([[0, 0], [0.43, 0], [0.48, 0.9], [0.5, 1], [0.52, 0.9], [0.57, 0], [1, 0]])
        const glowTexture = createHorizonTexture([[0, 0], [0.27, 0.025], [0.42, 0.15], [0.53, 0.31], [0.70, 0.11], [1, 0]])
        texturesToDispose.push(beamTexture, glowTexture)

        const beamMat = new THREE.MeshBasicMaterial({
          map: beamTexture,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
        const beamGeo = new THREE.PlaneGeometry(34, 0.72)
        materialsToDispose.push(beamMat)
        geometriesToDispose.push(beamGeo)
        const beamPlane = new THREE.Mesh(beamGeo, beamMat)
        beamPlane.position.set(0, 0, -0.35)
        horizonGroup.add(beamPlane)

        const glowMat = new THREE.MeshBasicMaterial({
          map: glowTexture,
          transparent: true,
          opacity: HORIZON_GLOW_STRENGTH,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
        const glowGeo = new THREE.PlaneGeometry(36, 3.2)
        materialsToDispose.push(glowMat)
        geometriesToDispose.push(glowGeo)
        const glowPlane = new THREE.Mesh(glowGeo, glowMat)
        glowPlane.position.set(0, 0.1, -0.45)
        horizonGroup.add(glowPlane)

        // Keep the glowing backdrop out of the floor's reflection pass.
        horizonGroup.traverse((object) => object.layers.set(1))
        camera.layers.enable(1)
        scene.add(horizonGroup)

        const letterMat = new THREE.MeshStandardMaterial({
          color: 0xfbf9f3,
          roughness: 0.34,
          metalness: 0.06,
          emissive: 0x0b2e26,
          emissiveIntensity: 0.25,
        })
        materialsToDispose.push(letterMat)

        const floorGeometry = new THREE.PlaneGeometry(80, 48)
        geometriesToDispose.push(floorGeometry)
        const floor = createWordmarkFloor(floorGeometry)
        duskState.floor = floor
        scene.add(floor)

        const gaps = [0.14, 0.14, 0.14, 0.12, 0.12, 0.56, 0.14, 0.14, 0]
        const glyphs = new Map()
        let totalWidth = 0
        const letters = [...WORDMARK.replace(' ', '')].map((ch, index) => {
          const cached = glyphs.get(ch)
          const glyph = cached ? { ...cached, mesh: cached.mesh.clone() } : buildGlyphMesh(ch, letterMat, geometriesToDispose)
          if (!cached) glyphs.set(ch, glyph)
          totalWidth += glyph.width + gaps[index]
          return { ...glyph, ch }
        })

        const scatterOffsets = [
          { x: -3.4, y: 1.9, z: 2.2, rx: 0.9, ry: -0.8, rz: 0.5 },
          { x: -2.2, y: -1.4, z: 3.1, rx: -0.7, ry: 0.6, rz: -0.4 },
          { x: -0.8, y: 2.3, z: 1.6, rx: 1.1, ry: 0.4, rz: 0.7 },
          { x: 0.4, y: -1.8, z: 2.8, rx: -0.8, ry: -0.9, rz: 0.3 },
          { x: 1.6, y: 2.1, z: 1.9, rx: 0.6, ry: 0.9, rz: -0.6 },
          { x: 2.6, y: -1.2, z: 2.6, rx: -1.0, ry: -0.5, rz: 0.8 },
          { x: 3.1, y: 1.7, z: 2.1, rx: 0.8, ry: 0.7, rz: -0.5 },
          { x: 3.9, y: -1.5, z: 3.0, rx: -0.9, ry: 0.6, rz: 0.4 },
          { x: 4.5, y: 1.5, z: 1.8, rx: 0.7, ry: -0.7, rz: -0.7 },
        ]

        let cursorX = -totalWidth * 0.5
        letters.forEach((info, idx) => {
          const centerX = cursorX + info.width * 0.5
          cursorX += info.width + gaps[idx]

          const mesh = info.mesh
          mesh.position.set(centerX, 0, 0)
          scene.add(mesh)

          const sc = scatterOffsets[idx % scatterOffsets.length]
          duskState.letters.push({
            mesh,
            targetX: centerX,
            targetY: 0,
            targetZ: 0,
            startX: centerX + sc.x,
            startY: sc.y,
            startZ: sc.z,
            startRotX: sc.rx,
            startRotY: sc.ry,
            startRotZ: sc.rz,
          })

          if (info.ch === 'o') {
            duskState.oTarget = {
              x: centerX,
              y: info.oCenterY || 0.56,
              z: 0,
              innerRadius: info.innerRadius || 0.35,
            }
            const portalGeo = new THREE.CircleGeometry(duskState.oTarget.innerRadius * 1.02, 48)
            const portalMat = new THREE.MeshBasicMaterial({
              color: 0x046353,
              transparent: true,
              opacity: 0,
            })
            geometriesToDispose.push(portalGeo)
            materialsToDispose.push(portalMat)
            const portalDisc = new THREE.Mesh(portalGeo, portalMat)
            portalDisc.position.set(duskState.oTarget.x, duskState.oTarget.y, -0.22)
            scene.add(portalDisc)
            duskState.oCoreMesh = portalDisc
          }
        })

        duskState.mode = 'three'
        duskState.wordWidth = totalWidth
        duskState.renderer = renderer
        duskState.scene = scene
        duskState.camera = camera
        duskState.beamMat = beamMat
        duskState.glowMat = glowMat
      } catch {
        duskState.mode = '2d'
      }
    }

    const resizeDusk = () => {
      const w = duskEl.clientWidth || window.innerWidth
      const h = duskEl.clientHeight || window.innerHeight
      if (duskState.mode === 'three' && duskState.renderer && duskState.camera) {
        duskState.renderer.setSize(w, h, false)
        const reflectionWidth = Math.max(1, Math.min(1024, Math.round(w * 0.65)))
        const reflectionHeight = Math.max(1, Math.min(640, Math.round(h * 0.65)))
        duskState.floor.getRenderTarget().setSize(reflectionWidth, reflectionHeight)
        duskState.floor.material.uniforms.texelSize.value.set(1 / reflectionWidth, 1 / reflectionHeight)
        duskState.camera.aspect = w / Math.max(1, h)
        const halfFovRad = THREE.MathUtils.degToRad(duskState.camera.fov * 0.5)
        const targetHalfSpan = ((duskState.wordWidth || 12) * 0.5) / 0.8
        const fitZ = targetHalfSpan / (Math.tan(halfFovRad) * Math.max(0.36, duskState.camera.aspect))
        duskState.baseZ = Math.max(11.5, fitZ)
        duskState.camera.far = Math.max(120, duskState.baseZ * 2.5)
        if (duskState.scene?.fog) {
          duskState.scene.fog.density = clamp(0.36 / duskState.baseZ, 0.006, 0.032)
        }
        duskState.camera.updateProjectionMatrix()
      } else if (duskState.mode === '2d') {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        duskCanvas.width = Math.round(w * dpr)
        duskCanvas.height = Math.round(h * dpr)
      }
    }

    const renderDusk = (p) => {
      if (duskState.mode === 'none' && (p >= 0.12 || isReducedMotion)) {
        initializeDusk()
        resizeDusk()
      }
      if (duskState.mode === 'none') return

      const w = duskEl.clientWidth || window.innerWidth
      const h = duskEl.clientHeight || window.innerHeight
      const duskVis = smoothstep(0.22, 0.34, p)
      duskEl.style.opacity = duskVis.toFixed(4)
      duskEl.classList.toggle('is-active', duskVis > 0.005)

      if (duskVis <= 0.005 && !isReducedMotion) return

      const overlayIn = isReducedMotion ? 1 : smoothstep(0.50, 0.58, p)
      const overlayOut = isReducedMotion ? 0 : smoothstep(0.70, 0.76, p)
      if (duskOverlayRef.current) {
        const overlayAlpha = overlayIn * (1 - overlayOut)
        duskOverlayRef.current.style.opacity = overlayAlpha.toFixed(4)
        duskOverlayRef.current.style.transform = `translate3d(0, ${((1 - overlayIn) * 14 - overlayOut * 14).toFixed(1)}px, 0)`
      }

      const panT = isReducedMotion ? 0 : easeInOutCubic(smoothstep(0.68, 0.82, p))
      const zoomT = isReducedMotion ? 0 : smoothstep(0.74, 0.96, p)
      const zoomEase = Math.pow(zoomT, 1.9)
      const portalT = isReducedMotion ? 0 : smoothstep(0.89, 0.985, p)
      const portalEl = portalRef.current

      if (duskState.mode === 'three' && duskState.renderer && duskState.camera) {
        const cam = duskState.camera
        const baseZ = duskState.baseZ || 15
        const ot = duskState.oTarget

        for (let i = 0; i < duskState.letters.length; i++) {
          const item = duskState.letters[i]
          const m = item.mesh
          const offset = i * 0.005
          const assembleT = isReducedMotion ? 1 : THREE.MathUtils.smootherstep(p, 0.25 + offset, 0.50 + offset)
          m.position.x = lerp(item.startX, item.targetX, assembleT)
          m.position.y = lerp(item.startY, item.targetY, assembleT)
          m.position.z = lerp(item.startZ, item.targetZ, assembleT)
          m.rotation.x = lerp(item.startRotX, 0, assembleT)
          m.rotation.y = lerp(item.startRotY, 0, assembleT)
          m.rotation.z = lerp(item.startRotZ, 0, assembleT)
        }

        const mirrorVis = smoothstep(0.42, 0.58, p) * (1 - smoothstep(0.74, 0.84, p))
        duskState.floor.visible = mirrorVis > 0.01
        duskState.floor.material.uniforms.strength.value = mirrorVis
        if (duskState.beamMat) duskState.beamMat.opacity = 1 - smoothstep(0.76, 0.88, p)
        if (duskState.glowMat) duskState.glowMat.opacity = HORIZON_GLOW_STRENGTH * (1 - smoothstep(0.76, 0.88, p))

        const parX = (ribbon.cameraPointer.x - 0.5) * 0.45 * (1 - panT)
        const parY = (ribbon.cameraPointer.y - 0.5) * -0.22 * (1 - panT)

        cam.position.set(lerp(parX, ot.x, panT), lerp(0.72 + parY, ot.y, panT), lerp(baseZ, 0.18, zoomEase))
        cam.lookAt(lerp(0, ot.x, panT), lerp(0.58, ot.y, panT), 0)

        if (duskState.oCoreMesh?.material) {
          duskState.oCoreMesh.material.opacity = smoothstep(0.74, 0.86, p)
        }

        const bgDark = smoothstep(0.76, 0.88, p)
        duskState.renderer.setClearColor(clearColor.copy(duskColor).lerp(portalColor, bgDark), 1)
        duskState.renderer.render(duskState.scene, cam)

        if (portalEl) {
          if (portalT > 0.002) {
            const vec = new THREE.Vector3(ot.x, ot.y, 0).project(cam)
            const sx = (vec.x * 0.5 + 0.5) * w
            const sy = (-vec.y * 0.5 + 0.5) * h
            const edgeVec = new THREE.Vector3(ot.x + ot.innerRadius, ot.y, 0).project(cam)
            const edgeX = (edgeVec.x * 0.5 + 0.5) * w
            const rPx = Math.max(24, Math.abs(edgeX - sx))
            const maxR = Math.hypot(w, h) * 1.15
            const portalScale = lerp(rPx / 70, maxR / 70, Math.pow(portalT, 1.8))
            portalEl.style.opacity = smoothstep(0.0, 0.18, portalT).toFixed(4)
            portalEl.style.left = `${sx.toFixed(1)}px`
            portalEl.style.top = `${sy.toFixed(1)}px`
            portalEl.style.transform = `translate3d(-50%, -50%, 0) scale(${portalScale.toFixed(3)})`
          } else {
            portalEl.style.opacity = '0'
          }
        }
      } else if (duskState.mode === '2d') {
        const ctx = duskCanvas.getContext('2d')
        if (!ctx) return
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        ctx.save()
        ctx.scale(dpr, dpr)
        ctx.fillStyle = '#041411'
        ctx.fillRect(0, 0, w, h)

        const hy = h * 0.52
        ctx.save()
        ctx.globalAlpha = 1 - smoothstep(0.76, 0.88, p)
        ctx.fillStyle = horizonGradient(ctx, w)
        ctx.save()
        ctx.globalAlpha *= HORIZON_GLOW_STRENGTH * 0.40
        ctx.filter = `blur(${Math.max(7, h * 0.022)}px)`
        ctx.fillRect(0, hy - 12, w, 19)
        ctx.restore()
        ctx.fillRect(0, hy - 1.5, w, 3)
        ctx.restore()

        const fontSize = clamp(w * 0.11, 44, 150)
        const assembleT = isReducedMotion ? 1 : THREE.MathUtils.smootherstep(p, 0.25, 0.54)
        const scale2d = lerp(1, 18, zoomEase)
        const oOffsetX = -fontSize * 1.95
        ctx.save()
        ctx.translate(w * 0.5 - oOffsetX * (scale2d - 1), hy)
        ctx.scale(scale2d, scale2d)
        ctx.font = `700 ${fontSize}px ${siteFont('aeonik', 'Aeonik')}, Arial, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillStyle = '#FFFBF5'
        ctx.globalAlpha = assembleT
        ctx.fillText(WORDMARK, 0, -2)
        const mirrorVis = smoothstep(0.42, 0.58, p) * (1 - smoothstep(0.74, 0.84, p))
        ctx.beginPath()
        ctx.rect(-w, 0, w * 2, h)
        ctx.clip()
        ctx.scale(1, -1)
        const reflection = ctx.createLinearGradient(0, 0, 0, -fontSize * 0.76)
        reflection.addColorStop(0, 'rgba(186, 221, 207, 0.48)')
        reflection.addColorStop(1, 'rgba(186, 221, 207, 0)')
        ctx.fillStyle = reflection
        ctx.filter = 'blur(1px)'
        ctx.globalAlpha = assembleT * mirrorVis
        ctx.fillText(WORDMARK, 0, -2)
        ctx.restore()
        ctx.restore()

        if (portalEl) {
          if (portalT > 0.002) {
            const maxR2 = Math.hypot(w, h) * 1.15
            const sc2 = lerp(0.3, maxR2 / 70, Math.pow(portalT, 2))
            portalEl.style.opacity = smoothstep(0.0, 0.14, portalT).toFixed(4)
            portalEl.style.left = '50%'
            portalEl.style.top = `${hy - fontSize * 0.35}px`
            portalEl.style.transform = `translate3d(-50%, -50%, 0) scale(${sc2.toFixed(3)})`
          } else {
            portalEl.style.opacity = '0'
          }
        }
      }
    }

    let lastHeroProgress = -1
    const updateHeroDOM = () => {
      if (progress === lastHeroProgress) return
      lastHeroProgress = progress
      const fadeT = isReducedMotion ? 0 : smoothstep(0.0, 0.18, progress)
      heroEl.style.visibility = progress > HERO_HIDE_PROGRESS && !isReducedMotion ? 'hidden' : 'visible'
      if (heroHeadRef.current) {
        heroHeadRef.current.style.transform = `translate3d(0, ${(-fadeT * 12).toFixed(2)}vh, 0)`
        heroHeadRef.current.style.opacity = (1 - fadeT).toFixed(4)
      }
      if (heroBottomRef.current) {
        heroBottomRef.current.style.transform = `translate3d(0, ${(-fadeT * 5).toFixed(2)}vh, 0)`
        heroBottomRef.current.style.opacity = (1 - fadeT * 1.15).toFixed(4)
      }
    }

    const onResize = () => {
      ribbon.resize()
      resizeDusk()
      progress = getScrollProgress(wrap.getBoundingClientRect())
      if (isReducedMotion) {
        ribbon.render(0, 0, 0)
        if (duskState.mode !== 'none') renderDusk(0.55)
      }
    }
    onResize()
    window.addEventListener('resize', onResize, { passive: true })

    const startTime = performance.now()
    const tick = (now) => {
      const bounds = wrap.getBoundingClientRect()
      const scrollProgress = getScrollProgress(bounds)
      if (document.hidden || bounds.bottom < 0 || bounds.top > window.innerHeight) {
        progress = scrollProgress
        lastFrame = now
        rafId = requestAnimationFrame(tick)
        return
      }
      const t = (now - startTime) * 0.001
      const elapsed = now - lastFrame
      lastFrame = now
      // Keep a scroll jump or a slow first WebGL frame from skipping the fade.
      const nextProgress = THREE.MathUtils.damp(progress, scrollProgress, 22, Math.min(elapsed, 32) / 1000)
      progress = Math.abs(scrollProgress - progress) < 0.0001
        ? scrollProgress
        : clamp(nextProgress, progress - 0.08, progress + 0.08)
      updateHeroDOM()
      ribbon.render(Math.min(progress, HERO_HIDE_PROGRESS), t, elapsed)
      renderDusk(progress)

      if (!isReducedMotion) {
        rafId = requestAnimationFrame(tick)
      }
    }

    if (isReducedMotion) {
      updateHeroDOM()
      const renderStaticDusk = () => {
        if (document.documentElement.classList.contains('bb-loading')) {
          rafId = requestAnimationFrame(renderStaticDusk)
        } else {
          renderDusk(0.55)
        }
      }
      rafId = requestAnimationFrame(renderStaticDusk)
    } else {
      rafId = requestAnimationFrame(tick)
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      ribbon.dispose()
      geometriesToDispose.forEach((g) => g.dispose())
      materialsToDispose.forEach((m) => m.dispose())
      texturesToDispose.forEach((tx) => tx.dispose())
      duskState.floor?.dispose()
      duskState.renderer?.dispose()
    }
  }, [])

  const scrollToWork = (event) => {
    const target = document.getElementById('our-work')
    if (!target) return

    event.preventDefault()
    if (window.__bbLenis) {
      window.__bbLenis.scrollTo(target, { duration: 1.3 })
    } else {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }

  return (
    <div className={`bb-notiune-wrap${heroPlay ? ' is-playing' : ''}`} id="bb-notiune-landing" ref={wrapRef}>
      <section className="bb-notiune-hero" aria-labelledby="bb-hero-heading" ref={heroRef}>
        <canvas
          id="bb-ribbon-canvas"
          ref={ribbonCanvasRef}
          className="bb-ribbon-canvas"
          aria-hidden="true"
        />
        <svg className="bb-ribbon-fallback" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="bb-fallback-gradient"><stop offset="0" stopColor="#F58369" /><stop offset="0.35" stopColor="#046353" /><stop offset="0.72" stopColor="#14BC7E" /><stop offset="1" stopColor="#C7D993" /></linearGradient></defs>
          <path d="M -30 610 H 965 C 1015 610 1005 440 1070 440 C 1140 440 1130 740 1190 740 C 1260 740 1250 460 1320 460 C 1390 460 1380 610 1430 610 H 1630" fill="none" stroke="url(#bb-fallback-gradient)" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <button
          type="button"
          id="bb-hold-cue"
          ref={holdCueRef}
          className="bb-hold-cue"
          aria-label="Press and hold to move the ribbon"
        >
          <span className="bb-hold-cue__disc">
            <span className="bb-hold-cue__mouse">Click<br />and hold</span>
            <span className="bb-hold-cue__touch">Touch<br />and hold</span>
          </span>
        </button>

        <div className="bb-notiune-container bb-hero-grid">
          <div className="bb-hero-head" ref={heroHeadRef}>
            <h1 id="bb-hero-heading" className="bb-hero-h1">
              <span className="bb-line-mask">
                <span className="bb-line-inner" style={{ '--bb-delay': '0.14s' }}>
                  <SiteText field="home.hero.title" />
                </span>
              </span>
              <span className="bb-line-mask">
                <span className="bb-line-inner bb-vibe-accent" style={{ '--bb-delay': '0.36s' }}>
                  <span className="bb-vibe-serif"><SiteText field="home.hero.accent" /></span>
                </span>
              </span>
            </h1>
          </div>

          <div className="bb-hero-bottom" ref={heroBottomRef}>
            <div className="bb-hero-desc-col">
              <p className="bb-hero-desc">
                <SiteText field="home.hero.description" />
              </p>
              <div className="bb-hero-clocks" aria-label="Global agency time zones">
                {Object.entries(cityTimes).map(([city, time]) => <span className="bb-hero-clock-item" key={city}><strong>{time}</strong> {city}</span>)}
              </div>
            </div>

            <div className="bb-hero-actions">
              <SiteLink field="home.hero.contact.url" to="/contact-us" className="bb-cta-btn">
                <span className="bb-roll">
                  <span className="bb-roll-a"><SiteText field="home.hero.contact.label" /></span>
                  <span className="bb-roll-b" aria-hidden="true">
                    <SiteText field="home.hero.contact.label" />
                  </span>
                </span>
              </SiteLink>
              <SiteLink field="home.hero.work.url" to="#our-work" onOriginalClick={scrollToWork} className="bb-work-cue">
                <SiteText field="home.hero.work.label" />
              </SiteLink>
            </div>
          </div>
        </div>
      </section>

      <section className="bb-notiune-dusk" aria-labelledby="bb-dusk-heading" ref={duskRef}>
        <canvas id="bb-dusk-canvas" ref={duskCanvasRef} className="bb-dusk-canvas" aria-hidden="true" />
        <div id="bb-o-portal" ref={portalRef} className="bb-o-portal" aria-hidden="true" />
        <div className="bb-notiune-container bb-dusk-overlay" ref={duskOverlayRef}>
          <div className="bb-dusk-top">
            <h2 id="bb-dusk-heading" className="bb-dusk-label">
              <SiteText field="home.wordmark.caption" />
            </h2>
            <p className="bb-dusk-label"><SiteText field="home.wordmark.services" /></p>
          </div>
        </div>
      </section>
    </div>
  )
}
