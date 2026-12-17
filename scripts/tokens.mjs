import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { defaultPalette, neutrals, palettes, theme } from "../registry/tokens.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const checkOnly = process.argv.includes("--check")
const MIN_CONTRAST = 4.5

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

function parseColor(value) {
  const ref = value.match(/^var\(--color-([a-z]+-\d+)\)$/)
  if (ref) return parseColor(tailwindColor(ref[1]))
  const hex = value.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i)
  if (hex) {
    const n = parseInt(hex[1], 16)
    return { rgb: [n >> 16, (n >> 8) & 255, n & 255], alpha: hex[2] ? parseInt(hex[2], 16) / 255 : 1 }
  }
  const ok = value.match(/^oklch\(([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\)$/)
  if (ok) {
    const l = Number(ok[1]) / (ok[2] ? 100 : 1)
    return { rgb: oklchToRgb(l, Number(ok[3]), Number(ok[4])), alpha: 1 }
  }
  throw new Error(`Cannot read color "${value}". Use a 6-digit hex or var(--color-<name>-<n>).`)
}

function over(top, bottom, alpha = top.alpha) {
  return {
    rgb: top.rgb.map((v, i) => Math.round(v * alpha + bottom.rgb[i] * (1 - alpha))),
    alpha: 1,
  }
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

const toHex = ({ rgb }) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()

function paletteVars(name) {
  const { light, dark } = palettes[name]
  const darkTint = toHex(over(parseColor(dark.primary), parseColor(neutrals.dark.sidebar), 0.15))
  const shared = (primary) => ({
    primary,
    ring: primary,
    "chart-1": primary,
    "sidebar-primary": primary,
    "sidebar-ring": primary,
  })
  return {
    light: { ...shared(light.primary), "sidebar-accent": light.soft, "sidebar-accent-foreground": light.text },
    dark: { ...shared(dark.primary), "sidebar-accent": darkTint, "sidebar-accent-foreground": dark.primary },
  }
}

function modeVars(mode, palette) {
  return { ...neutrals[mode], ...paletteVars(palette)[mode] }
}

function contrastPairs(mode, vars) {
  const c = (key) => parseColor(vars[key])
  const tint = (key, alpha, base) => over(c(key), c(base), alpha)
  const pairs = []
  for (const surface of ["background", "card", "muted", "sidebar"]) {
    pairs.push([`foreground on ${surface}`, c("foreground"), c(surface)])
    pairs.push([`muted-foreground on ${surface}`, c("muted-foreground"), c(surface)])
  }
  pairs.push(
    ["primary-foreground on primary", c("primary-foreground"), c("primary")],
    ["primary text on background", c("primary"), c("background")],
    ["primary text on card", c("primary"), c("card")],
    ["secondary-foreground on secondary", c("secondary-foreground"), c("secondary")],
    ["accent-foreground on accent", c("accent-foreground"), c("accent")],
    ["sidebar-accent-foreground on sidebar-accent", c("sidebar-accent-foreground"), c("sidebar-accent")],
    ["sidebar-primary-foreground on sidebar-primary", c("sidebar-primary-foreground"), c("sidebar-primary")]
  )
  for (const surface of ["background", "card"]) {
    pairs.push(["primary button hover on " + surface, c("primary-foreground"), tint("primary", 0.8, surface)])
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

function checkContrast() {
  const failures = []
  let count = 0
  for (const palette of Object.keys(palettes)) {
    for (const mode of ["light", "dark"]) {
      for (const [label, fg, bg] of contrastPairs(mode, modeVars(mode, palette))) {
        count += 1
        const ratio = contrast(fg, bg)
        if (ratio < MIN_CONTRAST) failures.push(`${palette} ${mode}: ${label} is ${ratio.toFixed(2)}:1`)
      }
    }
  }
  return { failures, count }
}

const block = (selector, vars) =>
  `${selector} {\n${Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n}\n`

const colorTokens = Object.keys(modeVars("light", defaultPalette)).filter((k) => k !== "radius")

function baseCss() {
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
    block(":root", modeVars("light", defaultPalette)),
    block(".dark", modeVars("dark", defaultPalette)),
    "@layer base {\n  * {\n    @apply border-border outline-ring/50;\n  }\n  body {\n    @apply bg-background text-foreground antialiased;\n  }\n  html {\n    @apply font-sans;\n  }\n  button:not(:disabled),\n  [role=\"button\"]:not(:disabled) {\n    cursor: pointer;\n  }\n}\n",
  ].join("\n")
}

function paletteSwitchCss() {
  const parts = ["/* Generated by scripts/tokens.mjs. The showcase uses it to switch palettes at run time. */\n"]
  for (const name of Object.keys(palettes)) {
    const vars = paletteVars(name)
    parts.push(block(`html[data-palette="${name}"]:not(.dark)`, vars.light))
    parts.push(block(`html.dark[data-palette="${name}"]`, vars.dark))
  }
  return parts.join("\n")
}

function registryJson() {
  const base = {
    name: "base",
    type: "registry:theme",
    title: "Base tokens",
    description: `Neutral surfaces, Inter, an 8px control radius, a 12px card radius, soft shadows, light and dark. Ships the ${palettes[defaultPalette].label} palette.`,
    cssVars: { theme, light: modeVars("light", defaultPalette), dark: modeVars("dark", defaultPalette) },
  }
  const paletteItems = Object.entries(palettes).map(([name, { label }]) => ({
    name: `palette-${name}`,
    type: "registry:theme",
    title: `${label} palette`,
    description: `Sets the accent colors to ${label}. Install after @pino/base.`,
    cssVars: paletteVars(name),
  }))
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "pino",
    homepage: "https://ui.audreyleepino.com",
    items: [base, ...paletteItems],
  }
}

function paletteList() {
  const list = Object.entries(palettes).map(([name, { label, light }]) => ({
    name,
    label,
    swatchClass: `bg-[${light.primary}]`,
  }))
  return `// Generated by scripts/tokens.mjs.\nexport const palettes = ${JSON.stringify(list, null, 2)} as const\n\nexport const defaultPalette = ${JSON.stringify(defaultPalette)}\n`
}

const outputs = {
  "registry/base/globals.css": baseCss(),
  "app/palettes.css": paletteSwitchCss(),
  "registry.json": JSON.stringify(registryJson(), null, 2) + "\n",
  "lib/palettes.ts": paletteList(),
}

const { failures, count } = checkContrast()
if (failures.length) {
  console.error(`tokens: ${failures.length} contrast pair(s) are under ${MIN_CONTRAST}:1.`)
  for (const f of failures) console.error(`  ${f}`)
  console.error("Fix: change the color in registry/tokens.mjs, then run `pnpm tokens` again.")
  process.exit(1)
}
console.log(`tokens: all ${count} contrast pairs pass ${MIN_CONTRAST}:1.`)

let stale = []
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
