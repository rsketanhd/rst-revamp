/**
 * Colour helpers for Company & Branding: validation, contrast (WCAG 2.x),
 * readable text colour, and the shades the product derives from 3 brand colours.
 */

export type Rgb = { r: number; g: number; b: number }

const HEX6 = /^#[0-9A-Fa-f]{6}$/
const HEX3 = /^#[0-9A-Fa-f]{3}$/

/** Returns `#RRGGBB` (upper case) for a valid 3 or 6 digit hex, otherwise null. */
export function normalizeHex(value: string): string | null {
  const v = value.trim()
  const withHash = v.startsWith('#') ? v : `#${v}`
  if (HEX6.test(withHash)) return withHash.toUpperCase()
  if (HEX3.test(withHash)) {
    const [, r, g, b] = withHash
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase()
  }
  return null
}

/** A valid hex, or the fallback while the user is still typing. */
export function safeHex(value: string, fallback = '#E4472B') {
  return normalizeHex(value) ?? fallback
}

export function hexToRgb(hex: string): Rgb {
  const h = safeHex(hex).slice(1)
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

export function rgbToHex({ r, g, b }: Rgb) {
  const to = (n: number) =>
    Math.round(Math.min(255, Math.max(0, n)))
      .toString(16)
      .padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase()
}

/** Mixes `a` towards `b` by `t` (0 = a, 1 = b). */
export function mix(a: string, b: string, t: number) {
  const x = hexToRgb(a)
  const y = hexToRgb(b)
  return rgbToHex({
    r: x.r + (y.r - x.r) * t,
    g: x.g + (y.g - x.g) * t,
    b: x.b + (y.b - x.b) * t,
  })
}

export function withAlpha(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function hexToHsl(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h *= 60
  }
  return { h, s, l }
}

export function hslToHex(h: number, s: number, l: number) {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const hp = (((h % 360) + 360) % 360) / 60
  const x = c * (1 - Math.abs((hp % 2) - 1))
  let r = 0
  let g = 0
  let b = 0
  if (hp < 1) [r, g, b] = [c, x, 0]
  else if (hp < 2) [r, g, b] = [x, c, 0]
  else if (hp < 3) [r, g, b] = [0, c, x]
  else if (hp < 4) [r, g, b] = [0, x, c]
  else if (hp < 5) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  const m = l - c / 2
  return rgbToHex({ r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 })
}

function channel(c: number) {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** WCAG contrast ratio between two colours (1–21). */
export function contrastRatio(a: string, b: string) {
  const la = luminance(a)
  const lb = luminance(b)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

export const INK = '#161616'
export const WHITE = '#FFFFFF'

/** Black or white, whichever reads better on `bg`. */
export function readableText(bg: string) {
  return contrastRatio(bg, WHITE) >= contrastRatio(bg, INK) ? WHITE : INK
}

/** Darkens (or lightens) `hex` until it reaches `min` contrast on `bg`. */
export function ensureContrast(hex: string, bg: string, min = 4.5) {
  let out = safeHex(hex)
  const towards = luminance(bg) > 0.4 ? '#000000' : '#FFFFFF'
  for (let i = 0; i < 20 && contrastRatio(out, bg) < min; i += 1) {
    out = mix(out, towards, 0.08)
  }
  return out
}

/** Red brand colours can be mistaken for error states. */
export function looksLikeError(hex: string) {
  const { h, s, l } = hexToHsl(hex)
  return (h >= 345 || h <= 12) && s > 0.45 && l > 0.25 && l < 0.65
}

export type DerivedShades = {
  primaryHover: string
  primaryPressed: string
  selectedBg: string
  lightBg: string
  focusRing: string
  brandText: string
  primaryText: string
  secondaryText: string
  border: string
}

/** Every shade the product needs, derived from the 3 colours the customer picks. */
export function deriveShades(secondary: string, primary: string, accent: string): DerivedShades {
  const a = safeHex(primary)
  const s = safeHex(accent, '#FBF8F2')
  const p = safeHex(secondary, INK)
  return {
    primaryHover: mix(a, '#000000', 0.14),
    primaryPressed: mix(a, '#000000', 0.28),
    selectedBg: mix(a, '#FFFFFF', 0.93),
    lightBg: mix(a, '#FFFFFF', 0.82),
    focusRing: withAlpha(a, 0.35),
    brandText: ensureContrast(a, '#FFFFFF', 4.5),
    primaryText: readableText(a),
    secondaryText: readableText(p),
    border: mix(s, '#000000', 0.08),
  }
}

/** Suggests brand colours from a website address (stand-in for reading the site). */
export function suggestFromDomain(domain: string) {
  let hash = 0
  for (const ch of domain) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  const hue = hash % 360
  return {
    secondary: hslToHex(hue, 0.45, 0.14),
    primary: hslToHex(hue, 0.72, 0.46),
    accent: hslToHex(hue, 0.4, 0.97),
    gradientStart: hslToHex(hue, 0.78, 0.56),
    gradientStop: hslToHex(hue, 0.72, 0.36),
  }
}
