const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
const lerp = (from, to, t) => from + (to - from) * t

function smoothstep(from, to, value) {
  const t = clamp((value - from) / (to - from), 0, 1)
  return t * t * (3 - 2 * t)
}

function colorBetween(from, to, t) {
  return `rgb(${from.map((value, i) => Math.round(lerp(value, to[i], t))).join(',')})`
}

function buildBends() {
  const points = [[0, 0]]

  function curve(cx, cy, dx, dy, x, y) {
    const [startX, startY] = points[points.length - 1]
    const steps = 26
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const s = 1 - t
      points.push([
        s ** 3 * startX + 3 * s * s * t * cx + 3 * s * t * t * dx + t ** 3 * x,
        s ** 3 * startY + 3 * s * s * t * cy + 3 * s * t * t * dy + t ** 3 * y,
      ])
    }
  }

  const firstX = 0.066
  const spacing = 0.217
  curve(firstX, 0, firstX, -0.12, firstX, -0.25)

  for (let i = 0; i < 4; i++) {
    const direction = i % 2 === 0 ? -1 : 1
    const x = firstX + spacing * i
    points.push([x, direction * 0.54])
    curve(x, direction * 1.154, x + spacing, direction * 1.154, x + spacing, direction * 0.54)
  }

  const lastX = firstX + spacing * 4
  points.push([lastX, 0.25])
  curve(lastX, 0.12, lastX, 0, 1, 0)
  return points
}

const bends = buildBends()
const sampleCount = 129
const interactionEnd = 0.17
const interactiveSelector = 'a, button, input, select, textarea, [contenteditable], [role="button"]'

export function createHeroRibbon(hero, canvas, button, isReducedMotion) {
  const context = canvas.getContext('2d')
  const offsets = new Float32Array(sampleCount)
  const velocities = new Float32Array(sampleCount)
  const cursor = { x: 0, y: 0, vx: 0, vy: 0 }
  const pointer = { x: 0, y: 0 }
  const aim = { x: 0.5, y: 0.5 }
  const cameraPointer = { x: 0.5, y: 0.5 }
  let width = 1
  let height = 1
  let dpr = 1
  let homeX = 0
  let homeY = 0
  let radius = 0
  let gradient
  let bendStart = 0
  let bendEnd = 1
  let restY = 0
  let restAmplitude = 0
  let pointerId = null
  let keyboardKey = null
  let following = false
  let enabled = false
  let energy = 0
  let lastProgress = -1
  let needsRedraw = true
  let wasMoving = false

  function resize() {
    width = Math.max(1, hero.clientWidth)
    height = Math.max(1, hero.clientHeight)
    dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(3000000 / (width * height)))
    canvas.width = Math.max(1, Math.round(width * dpr))
    canvas.height = Math.max(1, Math.round(height * dpr))
    context?.setTransform(dpr, 0, 0, dpr, 0, 0)

    const portrait = height > width * 1.1
    const short = height < 530
    bendStart = portrait ? 0.25 : 0.50
    bendEnd = portrait ? 0.94 : 0.83
    restY = height * (portrait ? 0.52 : 0.65)
    restAmplitude = Math.min(height * (portrait ? 0.084 : 0.15), width * (portrait ? 0.19 : 0.09), 152)

    if (short) restAmplitude = Math.min(restAmplitude, height * 0.105)

    homeX = button.offsetLeft
    homeY = button.offsetTop
    radius = button.offsetWidth / 2 + 10
    if (!following) {
      cursor.x = homeX
      cursor.y = homeY
    }

    if (context) {
      gradient = context.createLinearGradient(0, 0, width, 0)
      gradient.addColorStop(0, '#f58369')
      gradient.addColorStop(0.35, '#046353')
      gradient.addColorStop(0.72, '#14bc7e')
      gradient.addColorStop(1, '#c7d993')
    }
    needsRedraw = true
  }

  function setFollowing(value) {
    if (following === value) return
    following = value
    hero.classList.toggle('has-hold-pointer', value)
  }

  function updatePointer(event) {
    const bounds = hero.getBoundingClientRect()
    const inside =
      event.clientX >= bounds.left &&
      event.clientX <= bounds.right &&
      event.clientY >= bounds.top &&
      event.clientY <= bounds.bottom
    pointer.x = clamp(event.clientX - bounds.left, 0, width)
    pointer.y = clamp(event.clientY - bounds.top, 0, height)
    aim.x = pointer.x / width
    aim.y = pointer.y / height
    return inside
  }

  function updateHolding() {
    const holding = pointerId !== null || keyboardKey !== null
    button.classList.toggle('is-holding', holding)
  }

  function onPointerMove(event) {
    if (!event.isPrimary || keyboardKey !== null) return
    if (event.pointerType === 'touch' && event.pointerId !== pointerId) return
    const inside = updatePointer(event)
    if (!enabled) return

    if (!inside && pointerId === null) {
      button.classList.remove('is-over-control')
      setFollowing(false)
      return
    }

    const control = event.target?.closest?.(interactiveSelector)
    const overControl = pointerId === null && Boolean(control && control !== button)
    button.classList.toggle('is-over-control', overControl)
    setFollowing(true)
  }

  function onPointerDown(event) {
    if (!enabled || !event.isPrimary || event.button !== 0 || pointerId !== null || keyboardKey !== null) return
    const control = event.target.closest?.(interactiveSelector)
    if ((control && control !== button) || (event.pointerType === 'touch' && control !== button)) return

    pointerId = event.pointerId
    onPointerMove(event)
    hero.setPointerCapture(pointerId)
    updateHolding()
  }

  function endPointer(event) {
    if (pointerId === null || (event && event.pointerId !== pointerId)) return
    const id = pointerId
    pointerId = null
    if (hero.hasPointerCapture(id)) hero.releasePointerCapture(id)
    updateHolding()
    if (event?.pointerType === 'touch' || event?.type !== 'pointerup') setFollowing(false)
  }

  function onPointerLeave() {
    if (pointerId !== null) return
    button.classList.remove('is-over-control')
    setFollowing(false)
  }

  function onKeyDown(event) {
    if (!enabled || (event.key !== ' ' && event.key !== 'Enter')) return
    event.preventDefault()
    if (event.repeat || pointerId !== null || keyboardKey !== null) return
    keyboardKey = event.key
    setFollowing(false)
    pointer.x = width * 0.44
    pointer.y = restY - height * 0.18
    updateHolding()
  }

  function endKey(event) {
    if (event && event.key !== keyboardKey) return
    if (event) event.preventDefault()
    keyboardKey = null
    updateHolding()
  }

  function resetInput() {
    endPointer()
    endKey()
    onPointerLeave()
  }

  function onButtonFocus() {
    if (button.matches(':focus-visible')) onPointerLeave()
  }

  if (context && !isReducedMotion) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave)
    hero.addEventListener('pointerdown', onPointerDown)
    hero.addEventListener('lostpointercapture', endPointer)
    window.addEventListener('pointerup', endPointer)
    window.addEventListener('pointercancel', endPointer)
    window.addEventListener('blur', resetInput)
    button.addEventListener('keydown', onKeyDown)
    button.addEventListener('keyup', endKey)
    button.addEventListener('focus', onButtonFocus)
    button.addEventListener('blur', resetInput)
  }

  function getContourY() {
    const u = (pointer.x / width - bendStart) / (bendEnd - bendStart)
    if (u <= 0 || u >= 1) return restY

    let minDistance = Infinity
    let closestY = restY
    for (const [x, y] of bends) {
      const pointY = restY + y * restAmplitude
      const distance = Math.abs(x - u) * width * (bendEnd - bendStart) + Math.abs(pointY - pointer.y) * 0.035
      if (distance < minDistance) {
        minDistance = distance
        closestY = pointY
      }
    }
    return closestY
  }

  function move(elapsed) {
    const holding = pointerId !== null || keyboardKey !== null
    const targetX = following ? clamp(pointer.x, 8, width - 8) : homeX
    const targetY = following ? clamp(pointer.y, 8, height - 8) : homeY
    const pull = holding ? clamp(pointer.y - getContourY(), -height * 0.33, height * 0.33) : 0
    const anchor = clamp(pointer.x / width, 0.025, 0.975)

    // Limit each integration step so a dropped frame cannot destabilize either spring.
    for (let remaining = clamp(elapsed / 16.67, 0, 3); remaining > 0; remaining -= 1) {
      const step = Math.min(remaining, 1)
      const decay = 0.67 ** step
      cursor.vx = (cursor.vx + (targetX - cursor.x) * 0.31 * step) * decay
      cursor.vy = (cursor.vy + (targetY - cursor.y) * 0.31 * step) * decay
      cursor.x += cursor.vx * step
      cursor.y += cursor.vy * step

      energy = lerp(energy, holding ? 1 : 0, 1 - 0.92 ** step)
      for (let i = 1; i < sampleCount - 1; i++) {
        const distance = i / (sampleCount - 1) - anchor
        const target = pull * Math.exp(-(distance * distance) / 0.0038)
        const tension = offsets[i - 1] - 2 * offsets[i] + offsets[i + 1]
        const stiffness = holding ? 0.115 : 0.052
        velocities[i] += ((target - offsets[i]) * stiffness + tension * 0.32) * step
        velocities[i] *= (holding ? 0.76 : 0.91) ** step
      }
      for (let i = 1; i < sampleCount - 1; i++) offsets[i] += velocities[i] * step
    }

    button.style.setProperty('--bb-hold-x', `${(cursor.x - homeX).toFixed(2)}px`)
    button.style.setProperty('--bb-hold-y', `${(cursor.y - homeY).toFixed(2)}px`)

    const moving = holding || following || energy > 0.002 || offsets.some(offset => Math.abs(offset) > 0.075)
    if (!moving && wasMoving) {
      offsets.fill(0)
      velocities.fill(0)
      energy = 0
    }
    return moving
  }

  function displacement(u) {
    const index = clamp(u * (sampleCount - 1), 0, sampleCount - 1)
    const left = Math.floor(index)
    return lerp(offsets[left], offsets[Math.min(left + 1, sampleCount - 1)], index - left)
  }

  function draw(progress, time) {
    if (!context) return
    context.clearRect(0, 0, width, height)

    if (progress !== lastProgress || needsRedraw) {
      const lightToMist = smoothstep(0.05, 0.24, progress)
      const mistToDark = smoothstep(0.22, 0.34, progress)
      hero.style.backgroundColor = mistToDark > 0.01
        ? colorBetween([223, 234, 228], [4, 20, 17], mistToDark)
        : colorBetween([255, 251, 245], [223, 234, 228], lightToMist)
      lastProgress = progress
      needsRedraw = false
    }

    if (progress > 0.42) return

    const expansion = smoothstep(0.03, 0.31, progress)
    const split = smoothstep(0.20, 0.33, progress)
    const baseStroke = clamp(Math.min(width, height) * 0.036, 14, 44)
    const stroke = lerp(baseStroke, Math.max(width, height) * 1.18, expansion ** 1.55)
    const baseY = lerp(restY, height * 0.5, expansion)
    const amplitude = lerp(restAmplitude, height * 0.42, expansion)

    const lineTo = (u, contour) => {
      const idle = Math.sin(u * 12 - time * 1.35) * energy * 1.7
      const y = baseY + contour * amplitude + (idle + displacement(u)) * (1 - expansion)
      context.lineTo(u * width, y)
    }

    context.beginPath()
    context.moveTo(-stroke, baseY)
    for (let i = 0; i < sampleCount; i++) {
      const u = i / (sampleCount - 1)
      if (u >= bendStart) break
      lineTo(u, 0)
    }
    for (const [x, y] of bends) lineTo(lerp(bendStart, bendEnd, x), y)
    for (let i = Math.ceil(bendEnd * (sampleCount - 1)); i < sampleCount; i++) {
      lineTo(i / (sampleCount - 1), 0)
    }
    context.lineTo(width + stroke, baseY)

    context.lineWidth = stroke
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.shadowColor = `rgba(9, 41, 41, ${0.12 * (1 - split)})`
    context.shadowBlur = lerp(14, 5, expansion)
    context.shadowOffsetY = lerp(6, 1, expansion)
    context.strokeStyle = gradient
    context.stroke()
    canvas.classList.add('is-ready')

    context.shadowColor = 'transparent'
    if (split > 0.005) {
      const slit = Math.max(2, split * split * height)
      context.fillStyle = '#041411'
      context.fillRect(0, (height - slit) * 0.5, width, slit)
    }
  }

  function render(progress, time, elapsed) {
    const active = Boolean(context) && !isReducedMotion && progress < interactionEnd
    if (active !== enabled) {
      enabled = active
      button.tabIndex = active ? 0 : -1
      if (!active) resetInput()
    }
    let moving = false
    if (!isReducedMotion) {
      const damping = 1 - 0.9 ** (Math.min(elapsed, 50) / 16.67)
      cameraPointer.x = lerp(cameraPointer.x, aim.x, damping)
      cameraPointer.y = lerp(cameraPointer.y, aim.y, damping)
      const fade = 1 - smoothstep(0.065, interactionEnd, progress)
      button.style.setProperty('--bb-cue-opacity', context ? fade : 0)
      button.style.visibility = fade > 0 && context ? 'visible' : 'hidden'
      if (fade > 0 || wasMoving) moving = move(elapsed)
    }
    if (needsRedraw || progress !== lastProgress || moving || wasMoving) draw(progress, time)
    wasMoving = moving
  }

  function dispose() {
    resetInput()
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerleave', onPointerLeave)
    hero.removeEventListener('pointerdown', onPointerDown)
    hero.removeEventListener('lostpointercapture', endPointer)
    window.removeEventListener('pointerup', endPointer)
    window.removeEventListener('pointercancel', endPointer)
    window.removeEventListener('blur', resetInput)
    button.removeEventListener('keydown', onKeyDown)
    button.removeEventListener('keyup', endKey)
    button.removeEventListener('focus', onButtonFocus)
    button.removeEventListener('blur', resetInput)
  }

  return { resize, render, dispose, cameraPointer }
}
