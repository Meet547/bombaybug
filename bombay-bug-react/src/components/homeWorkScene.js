import * as THREE from 'three'

const PANEL_WIDTH = 0.983
const PANEL_SEGMENTS = 48
const CAMERA_WAVE = 2.6

const vertexShader = `
  varying vec2 vUv;
  varying float vCurve;
  attribute float curve;

  void main() {
    vUv = uv;
    vCurve = curve;
    gl_Position = vec4(position, 1.0);
  }
`

const cardShader = `
  varying vec2 vUv;
  varying float vCurve;
  uniform sampler2D uImage;
  uniform vec2 uCrop;
  uniform vec2 uCardSize;
  uniform float uPan;

  void main() {
    float radius = min(uCardSize.x, uCardSize.y) * 0.042;
    vec2 corner = abs(vUv - 0.5) * uCardSize - uCardSize * 0.5 + radius;
    float roundedEdge = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - radius;
    float alpha = 1.0 - smoothstep(-fwidth(roundedEdge), fwidth(roundedEdge), roundedEdge);
    if (alpha < 0.01) discard;

    vec2 imageUv = vUv * uCrop + (1.0 - uCrop) * vec2(0.5, 1.0 - uPan);
    vec3 imageColor = texture2D(uImage, imageUv).rgb;
    float light = 0.42 + 0.49 * exp(-1.9 * vCurve * vCurve);
    float lightOffset = vCurve + 0.16 + 0.10 * (vUv.y - 0.5);
    float reflection = exp(-55.0 * lightOffset * lightOffset);
    vec3 color = imageColor * light + reflection * (0.043 + 0.012 * vUv.y);
    color += vec3(0.055) * smoothstep(-1.7, -0.25, roundedEdge) * (0.45 + vUv.y * 0.55);
    gl_FragColor = vec4(color, alpha);
  }
`

const floorShader = `
  varying vec2 vUv;
  uniform float uAspect;
  uniform float uTravel;

  void main() {
    float y = 1.0 - vUv.y;
    float depth = max(y - 0.495, 0.005);
    vec2 floorUv = vec2((vUv.x - 0.5) * uAspect * 1.86, 2.35) / depth;
    floorUv.x += uTravel * 0.36;
    vec2 distanceToLine = abs(fract(floorUv - 0.5) - 0.5);
    vec2 lines = 1.0 - smoothstep(vec2(0.0), max(fwidth(floorUv) * 1.15, vec2(0.007)), distanceToLine);
    float fade = smoothstep(0.57, 0.72, y) * (1.0 - smoothstep(0.83, 1.02, y));
    float grid = max(lines.x, lines.y) * fade * 0.105;
    gl_FragColor = vec4(vec3(grid + 0.0196), 1.0);
  }
`

const clamp = THREE.MathUtils.clamp

export function createHomeWorkScene(canvas, images) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true })
  if (!context) return null
  const renderer = new THREE.WebGLRenderer({ canvas, context })
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const floorGeometry = new THREE.PlaneGeometry(2, 2)
  const floor = new THREE.Mesh(floorGeometry, new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }',
    fragmentShader: floorShader,
    uniforms: { uAspect: { value: 1 }, uTravel: { value: 0 } },
    depthTest: false,
    depthWrite: false,
  }))
  floor.frustumCulled = false
  scene.add(floor)

  const geometry = new THREE.PlaneGeometry(2, 2, PANEL_SEGMENTS, 1)
  const cards = images.map((image) => {
    const texture = new THREE.Texture(image)
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
    texture.needsUpdate = true

    const surface = geometry.clone()
    const positions = surface.getAttribute('position')
    positions.setUsage(THREE.DynamicDrawUsage)
    const curve = new THREE.BufferAttribute(new Float32Array(positions.count), 1)
    curve.setUsage(THREE.DynamicDrawUsage)
    surface.setAttribute('curve', curve)

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: cardShader,
      uniforms: {
        uImage: { value: texture },
        uCrop: { value: new THREE.Vector2() },
        uCardSize: { value: new THREE.Vector2() },
        uPan: { value: 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(surface, material)
    mesh.frustumCulled = false
    scene.add(mesh)
    return { curve, image, mesh, positions, texture }
  })
  geometry.dispose()

  let width = 1
  let height = 1
  let pitch = 1
  let cardHeight = 1

  function resize(nextWidth, nextHeight) {
    width = nextWidth
    height = nextHeight
    const aspect = width / height
    pitch = width * clamp(0.83 / aspect, 0.452, 0.87)
    cardHeight = Math.min(height * 0.55, pitch * 0.69)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    floor.material.uniforms.uAspect.value = aspect

    const cardAspect = pitch * PANEL_WIDTH / cardHeight
    cards.forEach(({ image, mesh }) => {
      const imageAspect = image.naturalWidth / image.naturalHeight
      const uniforms = mesh.material.uniforms
      uniforms.uCrop.value.set(Math.min(1, cardAspect / imageAspect), Math.min(1, imageAspect / cardAspect))
      uniforms.uCardSize.value.set(pitch * PANEL_WIDTH, cardHeight)
    })
  }

  // The ribbon is sampled in screen space so the WebGL surfaces and the
  // native button bounds share the same curve at every scroll position.
  function project(offset, u, v) {
    const curveX = offset + (u - 0.5) * PANEL_WIDTH
    const depth = (1 - Math.cos(CAMERA_WAVE * curveX)) * 0.5
    const foreshortenedX = 0.92 * curveX + 0.08 * Math.sin(CAMERA_WAVE * curveX) / CAMERA_WAVE
    const tilt = (0.5 - v) * cardHeight * 0.065 * Math.sin(curveX * 1.85)
    const x = width * 0.5 + pitch * foreshortenedX + tilt
    const y = height * 0.493 + cardHeight * ((0.5 - v) * (1 - 0.34 * depth) - 0.034 * depth)
    return { x, y, curveX }
  }

  function positionButton(button, offset) {
    const edgeStart = Math.min(project(offset, 0, 0).x, project(offset, 0, 1).x)
    const edgeEnd = Math.max(project(offset, 1, 0).x, project(offset, 1, 1).x)
    const visible = edgeEnd > 0 && edgeStart < width
    button.dataset.visible = String(visible)
    if (!visible) return

    const point = (u, v) => {
      const { x, y } = project(offset, u, v)
      return `${x.toFixed(2)}px ${y.toFixed(2)}px`
    }
    const corner = 0.028
    const outline = [point(0, 1 - corner), point(corner, 1)]
    for (let step = 1; step < 12; step++) outline.push(point(step / 12, 1))
    outline.push(point(1 - corner, 1), point(1, 1 - corner), point(1, corner), point(1 - corner, 0))
    for (let step = 11; step > 0; step--) outline.push(point(step / 12, 0))
    outline.push(point(corner, 0), point(0, corner))
    button.style.clipPath = `polygon(${outline.join(',')})`

    const arrow = project(offset, 1 - 21 / pitch, 18 / cardHeight)
    button.style.setProperty('--arrow-x', `${arrow.x.toFixed(2)}px`)
    button.style.setProperty('--arrow-y', `${arrow.y.toFixed(2)}px`)
  }

  function render(progress, buttons) {
    floor.material.uniforms.uTravel.value = progress
    cards.forEach(({ curve, mesh, positions }, index) => {
      const delta = index - progress
      const offset = delta - cards.length * Math.round(delta / cards.length)
      const button = buttons[index]
      positionButton(button, offset)
      mesh.visible = button.dataset.visible === 'true'
      if (!mesh.visible) return

      for (let row = 0; row < 2; row++) {
        for (let column = 0; column <= PANEL_SEGMENTS; column++) {
          const vertex = row * (PANEL_SEGMENTS + 1) + column
          const { x, y, curveX } = project(offset, column / PANEL_SEGMENTS, 1 - row)
          positions.setXYZ(vertex, 2 * x / width - 1, 1 - 2 * y / height, 0)
          curve.setX(vertex, curveX)
        }
      }
      positions.needsUpdate = true
      curve.needsUpdate = true
      mesh.material.uniforms.uPan.value = clamp((0.45 - offset) * 0.35, 0.045, 0.45)
    })
    renderer.render(scene, camera)
  }

  function dispose() {
    cards.forEach(({ mesh, texture }) => {
      mesh.geometry.dispose()
      mesh.material.dispose()
      texture.dispose()
    })
    floorGeometry.dispose()
    floor.material.dispose()
    renderer.dispose()
  }

  return { resize, render, dispose }
}
