import { accents, defaultAccent, defaultGray, grays } from "@/lib/palettes"

export type Mode = "light" | "dark"
export type AccentName = (typeof accents)[number]["name"]
export type GrayName = (typeof grays)[number]["name"]
export type Theme = { accent: AccentName; gray: GrayName; mode: Mode }
export type ThemeState = `${AccentName}:${GrayName}:${Mode}`

const keys = { accent: "pino-accent", gray: "pino-gray", mode: "pino-mode" } as const

const accentNames: readonly string[] = accents.map((a) => a.name)
const grayNames: readonly string[] = grays.map((g) => g.name)
const changeEvent = "pino-theme-change"

export function isAccentName(value: unknown): value is AccentName {
  return typeof value === "string" && accentNames.includes(value)
}

export function isGrayName(value: unknown): value is GrayName {
  return typeof value === "string" && grayNames.includes(value)
}

export function applyTheme({ accent, gray, mode }: Theme) {
  const root = document.documentElement
  root.dataset.accent = accent
  root.dataset.gray = gray
  root.classList.toggle("dark", mode === "dark")
  window.dispatchEvent(new Event(changeEvent))
  try {
    localStorage.setItem(keys.accent, accent)
    localStorage.setItem(keys.gray, gray)
    localStorage.setItem(keys.mode, mode)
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
  const accent = isAccentName(root.dataset.accent) ? root.dataset.accent : defaultAccent
  const gray = isGrayName(root.dataset.gray) ? root.dataset.gray : defaultGray
  return `${accent}:${gray}:${root.classList.contains("dark") ? "dark" : "light"}`
}

export const serverThemeSnapshot = (): ThemeState => `${defaultAccent}:${defaultGray}:light`

export function parseTheme(state: ThemeState): Theme {
  const [accent, gray, mode] = state.split(":") as [AccentName, GrayName, Mode]
  return { accent, gray, mode }
}

export const themeBootScript = `(function(){try{var r=document.documentElement,s=localStorage,a=s.getItem("${keys.accent}"),g=s.getItem("${keys.gray}"),m=s.getItem("${keys.mode}");if(${JSON.stringify(accentNames)}.indexOf(a)>-1)r.dataset.accent=a;if(${JSON.stringify(grayNames)}.indexOf(g)>-1)r.dataset.gray=g;if(m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))r.classList.add("dark")}catch(e){}})()`
