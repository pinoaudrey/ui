import { defaultPalette, palettes } from "@/lib/palettes"

export type Mode = "light" | "dark"
export type PaletteName = (typeof palettes)[number]["name"]
export type ThemeState = `${PaletteName}:${Mode}`

export const paletteKey = "pino-palette"
export const modeKey = "pino-mode"

const paletteNames: readonly string[] = palettes.map((p) => p.name)
const changeEvent = "pino-theme-change"

export function isPaletteName(value: unknown): value is PaletteName {
  return typeof value === "string" && paletteNames.includes(value)
}

export function applyTheme(palette: PaletteName, mode: Mode) {
  const root = document.documentElement
  root.dataset.palette = palette
  root.classList.toggle("dark", mode === "dark")
  window.dispatchEvent(new Event(changeEvent))
  try {
    localStorage.setItem(paletteKey, palette)
    localStorage.setItem(modeKey, mode)
  } catch {
    // Storage can be blocked or full. The choice then lasts until the page reloads.
  }
}

export function subscribeTheme(onChange: () => void) {
  window.addEventListener(changeEvent, onChange)
  return () => window.removeEventListener(changeEvent, onChange)
}

export function themeSnapshot(): ThemeState {
  const root = document.documentElement
  const palette = isPaletteName(root.dataset.palette) ? root.dataset.palette : defaultPalette
  return `${palette}:${root.classList.contains("dark") ? "dark" : "light"}`
}

export const serverThemeSnapshot = (): ThemeState => `${defaultPalette}:light`

export function parseTheme(state: ThemeState): { palette: PaletteName; mode: Mode } {
  const [palette, mode] = state.split(":") as [PaletteName, Mode]
  return { palette, mode }
}

export const themeBootScript = `(function(){try{var n=${JSON.stringify(paletteNames)};var p=localStorage.getItem("${paletteKey}");if(n.indexOf(p)>-1)document.documentElement.dataset.palette=p;var m=localStorage.getItem("${modeKey}");if(m==="dark"||(!m&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}})()`
