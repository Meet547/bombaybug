import { useEffect, useRef } from 'react'

export default function RiveThumb({ src, stateMachine, artboard, fit = 'cover', alignment = 'center', active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !src || !active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let instance
    let cancelled = false
    const resize = () => instance?.resizeDrawingSurfaceToCanvas()
    const observer = new ResizeObserver(resize)

    import('./riveRuntime').then(({ loadThumbnail }) => {
      if (cancelled) return
      instance = loadThumbnail({
        src, canvas, stateMachine, artboard, fit, alignment,
        onLoad: () => {
          if (cancelled) return
          resize()
          observer.observe(canvas)
          canvas.parentElement.dataset.ready = 'true'
        },
      })
    }).catch(() => {
      // The poster remains visible when animation support is unavailable.
    })

    return () => {
      cancelled = true
      observer.disconnect()
      instance?.cleanup()
      delete canvas.parentElement?.dataset.ready
    }
  }, [src, stateMachine, artboard, fit, alignment, active])

  return (
    <div className="rive" aria-hidden="true">
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  )
}
