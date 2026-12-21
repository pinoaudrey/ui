import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import {
  accents,
  baseLayer,
  darkButtonCandidates,
  darkTextStops,
  defaultAccent,
  defaultGray,
  grayVars,
  grays,
  lightButtonCandidates,
  lightTextStops,
  ownDarkButton,
  pageColor,
  primaryHover,
  shared,
  statusVars,
  textColor,
  theme,
} from "../registry/tokens.mjs"
import { items as componentItems } from "../registry/items.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const checkOnly = process.argv.includes("--check")
const MIN_CONTRAST = 4.5
const MIN_NON_TEXT_CONTRAST = 3
const MODES = ["light", "dark"]

const tailwindTheme = readFileSync(
  createRequire(import.meta.url).resolve("tailwindcss/theme.css"),
  "utf8"
)

function tailwindColor(name) {
  const match = tailwindTheme.match(new RegExp(`--color-${name}:\\s*([^;]+);`))
  if (!match) throw new Error(`Unknown Tailwind color --color-${name}. Fix registry/tokens.mjs.`)
  return match[1].trim()
}

function oklchToRgb(l, c, h) {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ]
  return linear.map((v) => {
    const clamped = Math.min(1, Math.max(0, v))
    const srgb = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055
    return Math.round(srgb * 255)
  })
}

function over(top, bottom, alpha = top.alpha) {
  return {
    rgb: top.rgb.map((v, i) => Math.round(v * alpha + bottom.rgb[i] * (1 - alpha))),
    alpha: 1,
  }
}

function parseColor(value, vars = {}, seen = []) {
  const v = value.trim()
  const tailwind = v.match(/^var\(--color-([a-z]+-\d+|black|white)\)$/)
  if (tailwind) return parseColor(tailwindColor(tailwind[1]))
  const token = v.match(/^var\(--([a-z0-9-]+)(?:,\s*var\(--color-[a-z]+-\d+\))?\)$/)
  if (token) {
    const name = token[1]
    if (seen.includes(name)) {
      throw new Error(`--${name} refers to itself through ${seen.join(" -> ")}. Point one of them at a color in registry/tokens.mjs.`)
    }
    if (!(name in vars)) {
      throw new Error(`Cannot resolve var(--${name}). Define --${name} in registry/tokens.mjs.`)
    }
    return parseColor(vars[name], vars, [...seen, name])
  }
  const mix = v.match(/^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*(.+)\)$/)
  if (mix) return over(parseColor(mix[1], vars, seen), parseColor(mix[3], vars, seen), Number(mix[2]) / 100)
  const short = v.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i)
  if (short) return parseColor(`#${short.slice(1).map((d) => d + d).join("")}`)
  const hex = v.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i)
  if (hex) {
    const n = parseInt(hex[1], 16)
    return { rgb: [n >> 16, (n >> 8) & 255, n & 255], alpha: hex[2] ? parseInt(hex[2], 16) / 255 : 1 }
  }
  const ok = v.match(/^oklch\(([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+|none)\)$/)
  if (ok) {
    const l = Number(ok[1]) / (ok[2] ? 100 : 1)
    const hue = ok[4] === "none" ? 0 : Number(ok[4])
    return { rgb: oklchToRgb(l, Number(ok[3]), hue), alpha: 1 }
  }
  throw new Error(
    `Cannot read color "${value}". Use a 6-digit hex, var(--color-<name>-<n>), var(--<token>), or color-mix(in srgb, ...).`
  )
}

function luminance({ rgb }) {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

const hoverFor = (pick) => (pick.text === "light" ? primaryHover.light : primaryHover.dark)

function accentVars(name, picks) {
  const accent = accents[name]
  if (accent.mono) {
    const mono = (tint) => ({
      primary: textColor,
      "primary-foreground": pageColor,
      "primary-hover": primaryHover.mono,
      ring: textColor,
      "chart-1": textColor,
      "sidebar-primary": textColor,
      "sidebar-primary-foreground": pageColor,
      "sidebar-ring": textColor,
      "sidebar-accent": `color-mix(in srgb, ${textColor} ${tint}%, var(--sidebar))`,
      "sidebar-accent-foreground": textColor,
      "primary-text": textColor,
    })
    return { light: mono(8), dark: mono(12) }
  }
  const c = accent.color
  const onColor = { light: { light: "#FFFFFF", dark: textColor }, dark: { light: "#FFFFFF", dark: "var(--background)" } }
  const lightPrimary = c(picks.light.stop)
  const darkPrimary = accent.dark?.button ?? c(picks.dark.stop)
  const darkMark = accent.dark?.mark ?? darkPrimary
  const softLight = c(50)
  const passesOnEveryGray = (text) =>
    Object.keys(grays).every((gray) => {
      const vars = { ...grayVars(gray).light, soft: softLight }
      return contrast(parseColor(text, vars), parseColor("var(--soft)", vars)) >= MIN_CONTRAST
    })
  const softText = [c(800), c(900)].find(passesOnEveryGray) ?? textColor
  const visibleOnEveryPage = (color) =>
    Object.keys(grays).every((gray) => {
      const vars = grayVars(gray).light
      return contrast(parseColor(color, vars), parseColor(vars.background, vars)) >= MIN_NON_TEXT_CONTRAST
    })
  const lightMark = [lightPrimary, c(900)].find(visibleOnEveryPage) ?? textColor
  const darkSoft = `color-mix(in srgb, ${darkMark} 15%, var(--sidebar))`
  const lightText = pickText("light", lightPrimary, softLight, [
    ...(picks.light.text === "light" ? [lightPrimary] : []),
    ...lightTextStops.map(c),
    ...(accent.text ?? []),
  ])
  const darkText = pickText("dark", darkPrimary, darkSoft, [darkMark, ...darkTextStops.map(c)])
  const colored = (primary, onPrimary, hover, mark, soft, softText, text) => ({
    primary,
    "primary-foreground": onPrimary,
    "primary-hover": hover,
    ring: mark,
    "chart-1": mark,
    "sidebar-primary": primary,
    "sidebar-primary-foreground": onPrimary,
    "sidebar-ring": mark,
    "sidebar-accent": soft,
    "sidebar-accent-foreground": softText,
    "primary-text": text,
  })
  return {
    light: colored(lightPrimary, onColor.light[picks.light.text], hoverFor(picks.light), lightMark, softLight, softText, lightText),
    dark: colored(darkPrimary, onColor.dark[picks.dark.text], hoverFor(picks.dark), darkMark, darkSoft, darkMark, darkText),
  }
}

// The surfaces that --primary-text must hold 4.5:1 on. The primary-light badge tint is the last one.
function primaryTextSurfaces(mode, vars) {
  const c = (key) => parseColor(vars[key], vars)
  return [
    ...["background", "card", "muted", "sidebar", "sidebar-accent"].map((key) => [key, c(key)]),
    ["primary-light badge", over(c("primary"), c("card"), mode === "light" ? 0.1 : 0.15)],
  ]
}

function pickText(mode, primary, sidebarAccent, candidates) {
  const passes = (color) =>
    Object.keys(grays).every((gray) => {
      const vars = { ...grayVars(gray)[mode], primary, "sidebar-accent": sidebarAccent }
      return primaryTextSurfaces(mode, vars).every(([, bg]) => contrast(parseColor(color, vars), bg) >= MIN_CONTRAST)
    })
  return candidates.find(passes) ?? textColor
}

function modeVars(mode, gray, accentName, picks) {
  return {
    ...shared[mode],
    ...grayVars(gray)[mode],
    ...statusVars[mode],
    ...accentVars(accentName, picks)[mode],
  }
}

const PRIMARY_TEXT_PAIRS = ["primary text on background", "primary text on card", "primary-light badge on card"]

function contrastPairs(mode, vars) {
  const c = (key) => parseColor(vars[key], vars)
  const tint = (key, alpha, base) => over(c(key), c(base), alpha)
  const pairs = []
  for (const surface of ["background", "card", "muted", "sidebar"]) {
    pairs.push([`foreground on ${surface}`, c("foreground"), c(surface)])
    pairs.push([`muted-foreground on ${surface}`, c("muted-foreground"), c(surface)])
  }
  pairs.push(
    ["primary-foreground on primary", c("primary-foreground"), c("primary")],
    ["primary button hover", c("primary-foreground"), c("primary-hover")],
    ["invert-foreground on invert", c("invert-foreground"), c("invert")],
    ["primary text on background", c("primary"), c("background")],
    ["primary text on card", c("primary"), c("card")],
    ["secondary-foreground on secondary", c("secondary-foreground"), c("secondary")],
    ["accent-foreground on accent", c("accent-foreground"), c("accent")],
    ["sidebar-accent-foreground on sidebar-accent", c("sidebar-accent-foreground"), c("sidebar-accent")],
    ["sidebar-primary-foreground on sidebar-primary", c("sidebar-primary-foreground"), c("sidebar-primary")]
  )
  for (const surface of ["background", "card"]) {
    pairs.push([`shadcn primary hover (80% fade) on ${surface}`, c("primary-foreground"), tint("primary", 0.8, surface)])
    pairs.push([`chart-1 on ${surface}`, c("chart-1"), c(surface), MIN_NON_TEXT_CONTRAST])
  }
  for (const surface of ["background", "card", "muted"]) {
    pairs.push([`focus ring on ${surface}`, c("ring"), c(surface), MIN_NON_TEXT_CONTRAST])
    pairs.push([`destructive focus ring on ${surface}`, c("destructive"), c(surface), MIN_NON_TEXT_CONTRAST])
  }
  pairs.push(["sidebar focus ring on sidebar", c("sidebar-ring"), c("sidebar"), MIN_NON_TEXT_CONTRAST])
  for (const surface of ["background", "card", "popover", "muted", "sidebar"]) {
    pairs.push([`field edge on ${surface}`, c("field"), c(surface), MIN_NON_TEXT_CONTRAST])
  }
  for (const [label, bg] of primaryTextSurfaces(mode, vars)) {
    pairs.push([`primary-text on ${label}`, c("primary-text"), bg])
  }
  pairs.push(
    ["destructive text on card", c("destructive"), c("card")],
    ["destructive button text", c("destructive"), tint("destructive", mode === "light" ? 0.1 : 0.2, "card")],
    ["destructive button hover", c("destructive"), tint("destructive", mode === "light" ? 0.2 : 0.3, "card")]
  )
  const outlineBg = mode === "light" ? c("background") : tint("input", 0.3, "background")
  for (const tone of ["success", "warning", "info", "destructive"]) {
    pairs.push([`${tone}-outline badge`, c(`${tone}-foreground`), outlineBg])
  }
  const tintAlpha = mode === "light" ? 0.1 : 0.15
  pairs.push(["primary-light badge on card", c("primary"), tint("primary", tintAlpha, "card")])
  for (const tone of ["success", "warning", "info", "destructive"]) {
    const text = mode === "light" ? c(`${tone}-foreground`) : c(tone)
    pairs.push([`${tone}-light badge on card`, text, tint(tone, tintAlpha, "card")])
  }
  return pairs
}

// A button color reads as text only when it stands out from the page: dark under white text in light mode, or
// bright under dark text in dark mode.
function primaryIsText(mode, pick) {
  return !pick || pick.text === mode
}

function failuresFor(accentName, mode, pick) {
  const failures = []
  let count = 0
  const picks = { light: lightButtonCandidates[0], dark: darkButtonCandidates[0], [mode]: pick }
  for (const gray of Object.keys(grays)) {
    for (const [label, fg, bg, min = MIN_CONTRAST] of contrastPairs(mode, modeVars(mode, gray, accentName, picks))) {
      if (!primaryIsText(mode, pick) && PRIMARY_TEXT_PAIRS.includes(label)) continue
      count += 1
      const ratio = contrast(fg, bg)
      if (ratio < min) failures.push(`${accentName} on ${gray}, ${mode}: ${label} is ${ratio.toFixed(2)}:1 (needs ${min}:1)`)
    }
  }
  return { failures, count }
}

function buttonCandidates(accent, mode) {
  if (accent.mono) return [null]
  if (mode === "light") return lightButtonCandidates
  return accent.dark ? [ownDarkButton] : darkButtonCandidates
}

function pickButtonStops() {
  const picked = {}
  const failures = []
  let count = 0
  for (const name of Object.keys(accents)) {
    picked[name] = {}
    for (const mode of MODES) {
      const candidates = buttonCandidates(accents[name], mode)
      let last
      for (const pick of candidates) {
        last = failuresFor(name, mode, pick)
        if (!last.failures.length) {
          picked[name][mode] = pick
          break
        }
      }
      count += last.count
      if (!(mode in picked[name])) {
        failures.push({ accent: name, mode, tried: candidates.map(describePick), list: last.failures })
      }
    }
  }
  return { picked, failures, count }
}

function describePick(pick) {
  return pick ? `${pick.own ? "own color" : pick.stop} with ${pick.text} text` : "foreground"
}

const layerCss = (rules) =>
  Object.entries(rules)
    .map(([selector, body]) => {
      const lines = Object.entries(body).map(([k, v]) => (typeof v === "string" ? `    ${k}: ${v};` : `    ${k};`))
      return `  ${selector} {\n${lines.join("\n")}\n  }`
    })
    .join("\n")

const block = (selector, vars) =>
  `${selector} {\n${Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n}\n`

function baseCss(stops) {
  const vars = (mode) => modeVars(mode, defaultGray, defaultAccent, stops[defaultAccent])
  const colorTokens = Object.keys(vars("light")).filter((k) => k !== "radius")
  const themeInline = {
    ...Object.fromEntries(colorTokens.map((k) => [`color-${k}`, `var(--${k})`])),
    "radius-sm": "calc(var(--radius) * 0.6)",
    "radius-md": "calc(var(--radius) * 0.8)",
    "radius-lg": "var(--radius)",
    "radius-2xl": "calc(var(--radius) * 1.8)",
    "radius-3xl": "calc(var(--radius) * 2.2)",
    "radius-4xl": "calc(var(--radius) * 2.6)",
    ...theme,
  }
  return [
    "/* Generated by scripts/tokens.mjs from registry/tokens.mjs. Edit the source, then run `pnpm tokens`. */",
    '@import "tailwindcss";',
    '@import "tw-animate-css";',
    '@import "shadcn/tailwind.css";',
    "",
    "@custom-variant dark (&:is(.dark *));",
    "",
    block("@theme inline", themeInline),
    block(":root", vars("light")),
    block(".dark", vars("dark")),
    `@layer base {\n${layerCss(baseLayer)}\n}\n`,
  ].join("\n")
}

function switchCss(stops) {
  const parts = ["/* Generated by scripts/tokens.mjs. The showcase uses it to switch gray and accent at run time. */\n"]
  for (const name of Object.keys(grays)) {
    const vars = grayVars(name)
    parts.push(block(`html[data-gray="${name}"]:not(.dark)`, vars.light))
    parts.push(block(`html.dark[data-gray="${name}"]`, vars.dark))
  }
  for (const name of Object.keys(accents)) {
    const vars = accentVars(name, stops[name])
    parts.push(block(`html[data-accent="${name}"]:not(.dark)`, vars.light))
    parts.push(block(`html.dark[data-accent="${name}"]`, vars.dark))
  }
  return parts.join("\n")
}

function registryJson(stops) {
  const base = {
    name: "base",
    type: "registry:theme",
    title: "Base tokens",
    description: `Inter, an 8px control radius, a 12px card radius, soft shadows, status colors, light and dark. Ships the ${grays[defaultGray].label} grays and the ${accents[defaultAccent].label} accent.`,
    cssVars: {
      theme,
      light: modeVars("light", defaultGray, defaultAccent, stops[defaultAccent]),
      dark: modeVars("dark", defaultGray, defaultAccent, stops[defaultAccent]),
    },
    devDependencies: ["shadcn", "tw-animate-css"],
    css: {
      '@import "tw-animate-css"': {},
      '@import "shadcn/tailwind.css"': {},
      "@layer base": baseLayer,
    },
  }
  const grayItems = Object.entries(grays).map(([name, { label }]) => ({
    name: `gray-${name}`,
    type: "registry:theme",
    title: `${label} grays`,
    description: `Sets the surfaces, text, and borders to the Tailwind ${name} scale. Install after @pino/base.`,
    cssVars: grayVars(name),
  }))
  const accentItems = Object.entries(accents).map(([name, { label }]) => ({
    name: `accent-${name}`,
    type: "registry:theme",
    title: `${label} accent`,
    description: `Sets the accent colors to ${label}. Install after @pino/base.`,
    cssVars: accentVars(name, stops[name]),
  }))
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "pino",
    homepage: "https://ui.audreyleepino.com",
    items: [base, ...grayItems, ...accentItems, ...componentItems],
  }
}

// The same test as the shadcn CLI uses on the light value (see textColor in registry/tokens.mjs).
function assertCliSeesColors({ items }) {
  const bad = items.flatMap((item) =>
    Object.entries(item.cssVars?.light ?? {})
      .filter(([key, value]) => key !== "radius" && !/^(#|rgb|hsl|oklch)|--color-/.test(value))
      .map(([key, value]) => `${item.name}: --${key}: ${value}`)
  )
  if (!bad.length) return
  console.error(`tokens: the shadcn CLI does not read these light values as colors, so an app gets no utility for them:\n  ${bad.join("\n  ")}`)
  console.error("Fix: in registry/tokens.mjs or scripts/tokens.mjs, use textColor or pageColor, or another value that contains var(--color-...).")
  process.exit(1)
}

function swatchClass(name, stops) {
  const accent = accents[name]
  if (accent.mono) return "bg-foreground"
  if (accent.hue) return `bg-${accent.hue}-${stops.light.stop}`
  return `bg-[${accent.color(stops.light.stop)}]`
}

function optionsModule(stops) {
  const accentList = Object.entries(accents).map(([name, { label }]) => ({
    name,
    label,
    swatchClass: swatchClass(name, stops[name]),
  }))
  const grayList = Object.entries(grays).map(([name, { label }]) => ({ name, label, swatchClass: `bg-${name}-500` }))
  return [
    "// Generated by scripts/tokens.mjs.",
    `export const accents = ${JSON.stringify(accentList, null, 2)} as const`,
    "",
    `export const grays = ${JSON.stringify(grayList, null, 2)} as const`,
    "",
    `export const defaultAccent = ${JSON.stringify(defaultAccent)}`,
    `export const defaultGray = ${JSON.stringify(defaultGray)}`,
    "",
  ].join("\n")
}

const { picked, failures, count } = pickButtonStops()
if (failures.length) {
  for (const { accent, mode, tried, list } of failures) {
    console.error(`tokens: ${accent} in ${mode} mode fails at every allowed button stop (${tried.join("; ")}).`)
    console.error(`  At ${tried.at(-1)}, ${list.length} pair(s) fail:`)
    for (const f of [...new Set(list)]) console.error(`    ${f}`)
    console.error(
      mode === "dark" && accents[accent].dark
        ? `  Fix: change dark.button or dark.mark of ${accent} in registry/tokens.mjs.`
        : `  Fix: change the color of ${accent} in registry/tokens.mjs, or add a candidate to ${mode}ButtonCandidates there.`
    )
  }
  console.error("Then run `pnpm tokens` again.")
  process.exit(1)
}
console.log(`tokens: every accent passes on every gray, light and dark (${count} checks: ${MIN_CONTRAST}:1 for text, ${MIN_NON_TEXT_CONTRAST}:1 for the focus rings and chart-1).`)
function lowestTextContrast(name, mode) {
  return Math.min(
    ...Object.keys(grays).flatMap((gray) => {
      const vars = modeVars(mode, gray, name, picked[name])
      const text = parseColor(vars["primary-text"], vars)
      return primaryTextSurfaces(mode, vars).map(([, bg]) => contrast(text, bg))
    })
  )
}

for (const [name, pick] of Object.entries(picked)) {
  console.log(`tokens: ${name} button = ${describePick(pick.light)} in light, ${describePick(pick.dark)} in dark`)
  const text = (mode) => `${accentVars(name, pick)[mode]["primary-text"]} (lowest ${lowestTextContrast(name, mode).toFixed(2)}:1)`
  console.log(`tokens:   ${name} primary-text = ${text("light")} in light, ${text("dark")} in dark`)
  for (const mode of MODES.filter((m) => !primaryIsText(m, pick[m]))) {
    console.log(`tokens:   the ${name} button color is too faint for text in ${mode} mode. Not checked: ${PRIMARY_TEXT_PAIRS.join(", ")}.`)
    console.log(`tokens:   With ${name}, use text-primary-text, not text-primary, for text. The README section "Button shades" lists the uses to avoid.`)
  }
}

const registry = registryJson(picked)
assertCliSeesColors(registry)

const outputs = {
  "registry/base/globals.css": baseCss(picked),
  "app/palettes.css": switchCss(picked),
  "registry.json": JSON.stringify(registry, null, 2) + "\n",
  "lib/palettes.ts": optionsModule(picked),
}

const stale = []
for (const [rel, content] of Object.entries(outputs)) {
  const path = join(root, rel)
  let current = null
  try {
    current = readFileSync(path, "utf8")
  } catch {}
  if (current === content) continue
  if (checkOnly) stale.push(rel)
  else {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, content)
    console.log(`tokens: wrote ${rel}`)
  }
}
if (stale.length) {
  console.error(`tokens: generated files are out of date: ${stale.join(", ")}`)
  console.error("Fix: run `pnpm tokens` and commit the result.")
  process.exit(1)
}
