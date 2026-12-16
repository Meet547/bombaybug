export const FONT_ROLES = [
  ['aeonik', 'Aeonik', 'Primary type for navigation, major headings and body copy'],
  ['conforto', 'Conforto', 'Service headings and expressive display type'],
  ['editorial', 'Ppeditorialnew', 'Editorial accents and italic highlights'],
  ['unbounded', 'Unbounded', 'Loading screen wordmark'],
  ['arial', 'Arial', 'Utility text'],
  ['roboto', 'Roboto Mono', 'Monospaced details'],
  ['vietnam-pro', 'Be Vietnam Pro', 'Supporting copy'],
  ['vietnam', 'Be Vietnam', 'Supporting copy'],
  ['aeonik-trial', 'Aeoniktrial', 'Alternate Aeonik'],
  ['aeonik-air', 'Aeonik air', 'Alternate Aeonik Air'],
  ['editorial-alt', 'Ppeditorialnew 1', 'Alternate editorial'],
  ['editorial-two', 'Ppeditorialnew 2', 'Alternate editorial'],
  ['editorial-three', 'Ppeditorialnew 3', 'Alternate editorial'],
  ['conforto-alt', 'Conforto 1', 'Alternate Conforto'],
  ['manrope', 'Manrope', 'Secondary sans serif'],
  ['hiatus', 'Hiatus', 'Decorative lettering'],
  ['righteous', 'Righteous', 'Decorative lettering'],
  ['demo', 'Demo', 'Display lettering'],
  ['eiko', 'Ppeiko', 'Display serif'],
  ['radio', 'Radiogrotesk', 'Display grotesk'],
  ['reckoner', 'Reckoner', 'Display lettering'],
  ['stylesheet', 'Stylesheet', 'Display lettering'],
  ['georgia', 'Georgia', 'Georgia fallback'],
  ['helvetica-neue', 'Helvetica Neue', 'Helvetica Neue fallback'],
  ['helvetica', 'Helvetica', 'Helvetica fallback'],
  ['impact', 'Impact', 'Impact fallback'],
  ['haettenschweiler', 'Haettenschweiler', 'Condensed display fallback'],
  ['franklin', 'Franklin Gothic Bold', 'Bold display fallback'],
  ['charcoal', 'Charcoal', 'Charcoal fallback'],
  ['ubuntu', 'Ubuntu', 'Ubuntu fallback'],
  ['segoe', 'Segoe UI', 'Windows interface fallback'],
  ['verdana', 'Verdana', 'Verdana fallback'],
  ['sans', 'sans-serif', 'System sans serif'],
  ['serif', 'serif', 'System serif'],
  ['mono', 'monospace', 'System monospace'],
]

// The dashboard offers bundled families and common system fonts.
export const FONT_OPTIONS = [...new Set([
  'Aeonik', 'Aeonik air', 'Aeoniktrial', 'Conforto', 'Conforto 1', 'Demo', 'Ppeditorialnew',
  'Ppeditorialnew 1', 'Ppeditorialnew 2', 'Ppeditorialnew 3', 'Stylesheet', 'Righteous', 'Unbounded',
  'Arial', 'Georgia', 'Verdana', 'Trebuchet MS', 'Helvetica', 'Helvetica Neue', 'Segoe UI', 'Impact',
  'serif', 'sans-serif', 'monospace',
  'Times New Roman', 'Courier New', 'system-ui',
])].sort((a, b) => a.localeCompare(b))

export function fontValue(family) {
  return /^(?:serif|sans-serif|monospace|system-ui)$/.test(family) ? family : JSON.stringify(family)
}

export function fontFamily(role, setting) {
  return setting?.url ? `"Studio ${role}"` : setting?.family ? fontValue(setting.family) : undefined
}

export function fontFace(role, setting) {
  return setting?.url ? `@font-face{font-family:"Studio ${role}";src:url("${setting.url}") format("woff2");font-display:swap;}` : ''
}
