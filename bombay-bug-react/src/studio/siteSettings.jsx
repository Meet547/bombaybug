import { useState, useSyncExternalStore } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { contentField } from './content'
import { fontFace, fontFamily } from './fonts'
import { mediaKey } from './mediaKey'

let images = {}
let fonts = {}
let content = {}
let projects = []
let fontStyle
let pending
let refreshQueued = false
const listeners = new Set()
const loadingBackgrounds = new Map()

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useImageSettings() {
  return useSyncExternalStore(subscribe, () => images)
}

export function useContentSettings() {
  return useSyncExternalStore(subscribe, () => content)
}

export function useProjectSettings() {
  return useSyncExternalStore(subscribe, () => projects)
}

export function useSiteValue(key, fallback) {
  return useSyncExternalStore(subscribe, () => siteValue(content, key, fallback))
}

export function siteValue(settings, key, fallback = contentField(key)?.original) {
  return settings[key] ?? fallback
}

export function SiteText({ field, fallback }) {
  return useSiteValue(field, fallback)
}

export function textProps(settings, key, html) {
  if (settings[key] == null) return { dangerouslySetInnerHTML: { __html: html } }
  return { children: settings[key], style: { whiteSpace: 'pre-line' } }
}

export function SiteLink({ field, to, nav = false, onOriginalClick, onClick, className, children, ...props }) {
  const destination = useSiteValue(field, to)
  function click(event) {
    onClick?.(event)
    if (!event.defaultPrevented && destination === to) onOriginalClick?.(event)
  }
  if (destination.startsWith('/') || destination.startsWith('#')) {
    const Component = nav ? NavLink : Link
    return <Component {...props} to={destination} className={className} onClick={click}>{children}</Component>
  }
  const linkClass = typeof className === 'function' ? className({ isActive: false, isPending: false }) : className
  return <a {...props} href={destination} className={linkClass} onClick={click}>{children}</a>
}

function applySettings(settings) {
  const changed = (previous, next) => JSON.stringify(previous) !== JSON.stringify(next)
  const nextImages = settings.images ?? {}
  const nextFonts = settings.fonts ?? {}
  const nextContent = settings.content ?? {}
  const nextProjects = Array.isArray(settings.projects) ? settings.projects : []
  if (changed(projects, nextProjects)) {
    projects = nextProjects
    notify = true
  }
  const rootStyle = document.documentElement.style
  let notify = false

  if (changed(images, nextImages)) {
    for (const key of Object.keys(images)) {
      if (key.startsWith('background-') && !nextImages[key]) rootStyle.removeProperty(`--bb-${key}`)
    }
    images = nextImages
    notify = true
  }
  for (const [key, url] of Object.entries(images)) {
    if (!key.startsWith('background-')) continue
    const property = `--bb-${key}`
    const cssValue = `url("${url}")`
    if (rootStyle.getPropertyValue(property) === cssValue || loadingBackgrounds.get(key) === url) continue
    const asset = new Image()
    loadingBackgrounds.set(key, url)
    function finish(loaded) {
      if (loadingBackgrounds.get(key) === url) loadingBackgrounds.delete(key)
      if (images[key] !== url) return
      if (loaded) rootStyle.setProperty(property, cssValue)
      else rootStyle.removeProperty(property)
    }
    asset.onload = () => finish(true)
    asset.onerror = () => finish(false)
    asset.src = url
  }
  if (changed(fonts, nextFonts)) {
    if (!fontStyle) {
      fontStyle = document.createElement('style')
      document.head.append(fontStyle)
    }
    fontStyle.textContent = Object.entries(nextFonts).map(([role, setting]) => fontFace(role, setting)).join('')
    for (const role of Object.keys(fonts)) {
      if (!nextFonts[role]) rootStyle.removeProperty(`--bb-font-${role}`)
    }
    for (const [role, setting] of Object.entries(nextFonts)) {
      rootStyle.setProperty(`--bb-font-${role}`, fontFamily(role, setting))
    }
    fonts = nextFonts
    notify = true
  }
  if (changed(content, nextContent)) {
    content = nextContent
    notify = true
  }
  if (notify) for (const listener of listeners) listener()
}

export function loadSiteSettings() {
  if (pending) return pending
  pending = (async () => {
    try {
      const response = await fetch('/api/site/settings', { cache: 'no-store', signal: AbortSignal.timeout(10_000) })
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return
      applySettings(await response.json())
    } catch {
      // A failed refresh leaves the last successfully loaded settings in place.
    } finally {
      pending = undefined
      if (refreshQueued) {
        refreshQueued = false
        void loadSiteSettings()
      }
    }
  })()
  return pending
}

export function watchSiteSettings() {
  const refresh = () => {
    if (pending) refreshQueued = true
    else void loadSiteSettings()
  }
  if ('BroadcastChannel' in window) {
    const channel = new BroadcastChannel('bombay-bug-studio')
    channel.onmessage = refresh
  }
  window.addEventListener('focus', refresh)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh() })
  window.addEventListener('pageshow', event => { if (event.persisted) refresh() })
  window.setInterval(() => { if (!document.hidden) void loadSiteSettings() }, 30_000)
}

export function imageReplacement(src, settings, slot) {
  if (slot && settings?.[slot]) return settings[slot]
  return src ? settings[mediaKey(src)] : undefined
}

export function siteFont(role, fallback) {
  return fontFamily(role, fonts[role]) || fallback
}

export function SiteImage({ slot, src, srcSet, sizes, onError, ...props }) {
  const replacement = imageReplacement(src, useImageSettings(), slot)
  const [failed, setFailed] = useState('')
  const useReplacement = replacement && replacement !== failed
  return <img
    {...props}
    src={useReplacement ? replacement : src}
    srcSet={useReplacement ? undefined : srcSet}
    sizes={useReplacement ? undefined : sizes}
    onError={event => {
      if (useReplacement) setFailed(replacement)
      else onError?.(event)
    }}
  />
}
