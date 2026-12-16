import { useEffect } from 'react'

const focusable = 'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'

export function useDialogFocus(ref, open) {
  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return

    const restore = document.activeElement
    const items = () => [...dialog.querySelectorAll(focusable)].filter(element =>
      element.tabIndex >= 0 && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden'
    )
    const frame = requestAnimationFrame(() => items()[0]?.focus({ preventScroll: true }))

    const trap = event => {
      if (event.key !== 'Tab') return
      const available = items()
      const first = available[0]
      const last = available.at(-1)
      const current = document.activeElement
      if (!first) return
      if (!dialog.contains(current) || current === (event.shiftKey ? first : last)) {
        event.preventDefault()
        const next = event.shiftKey ? last : first
        next.focus()
      }
    }

    dialog.addEventListener('keydown', trap)
    return () => {
      cancelAnimationFrame(frame)
      dialog.removeEventListener('keydown', trap)
      if (restore instanceof HTMLElement && restore.isConnected) restore.focus({ preventScroll: true })
    }
  }, [ref, open])
}
