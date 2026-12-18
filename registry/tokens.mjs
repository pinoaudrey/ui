const tw = (hue) => (stop) => `var(--color-${hue}-${stop})`

const ramp = (hexes) => {
  const stops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
  return (stop) => {
    const hex = hexes[stops.indexOf(stop)]
    if (!hex) throw new Error(`The custom ramp has no ${stop} stop. Use a stop from 50 to 900.`)
    return hex
  }
}

export const accents = {
  blue: { label: "Blue", hue: "blue", color: tw("blue") },
  sky: { label: "Sky", hue: "sky", color: tw("sky") },
  violet: { label: "Violet", hue: "violet", color: tw("violet") },
  pink: { label: "Pink", hue: "pink", color: tw("pink") },
  forest: { label: "Forest", hue: "green", color: tw("green") },
  coffee: {
    label: "Coffee",
    color: ramp(["#F6F3F1", "#E9E1DC", "#D4C4B9", "#B9A08F", "#9C7D69", "#81624F", "#694F40", "#563F35", "#46352D", "#3A2C26"]),
  },
  orange: {
    label: "Orange",
    color: ramp(["#FFF3E0", "#FFE0B2", "#FFCC80", "#FFB74D", "#FFA726", "#FF9800", "#FB8C00", "#F57C00", "#EF6C00", "#E65100"]),
    text: ["#9A3412"],
  },
  yellow: {
    label: "Yellow",
    color: ramp(["#FFFDE7", "#FFF9C4", "#FFF59D", "#FFF176", "#FFEE58", "#FFEB3B", "#FDD835", "#FBC02D", "#F9A825", "#F57F17"]),
    text: ["#854D0E"],
  },
  red: {
    label: "Red",
    color: ramp(["#FFF0F0", "#FFDBDB", "#FFB8B8", "#FF8A8A", "#FF4D4D", "#FF0000", "#E00000", "#C40000", "#A80000", "#8F0000"]),
  },
  ink: { label: "Ink", mono: true },
}

export const defaultAccent = "blue"

export const grays = {
  zinc: { label: "Zinc" },
  neutral: { label: "Neutral" },
  slate: { label: "Slate" },
  gray: { label: "Gray" },
}

export const defaultGray = "zinc"

// The picker tries these in order and keeps the first that passes on every gray.
// "light" text is white. "dark" text is the near-black of the gray in light mode and the page color in dark mode.
export const lightButtonCandidates = [
  { stop: 600, text: "light" },
  { stop: 700, text: "light" },
  { stop: 800, text: "light" },
  { stop: 500, text: "dark" },
  { stop: 400, text: "dark" },
]
// The text color of an accent (--primary-text). The picker keeps the first stop that holds 4.5:1 on every surface and gray.
// An accent's own `text` list goes after these stops, for a ramp with no dark enough stop.
export const lightTextStops = [600, 700, 800, 900]
export const darkTextStops = [400, 300, 200]

export const darkButtonCandidates = [
  { stop: 400, text: "dark" },
  { stop: 300, text: "dark" },
]

export const theme = {
  "font-sans": 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif',
  "font-heading": 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif',
  "font-mono": 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  "radius-xl": "0.75rem",
  "shadow-xs": "0 1px 2px 0 rgb(0 0 0 / 0.04)",
  "shadow-sm": "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
}

export function grayVars(name) {
  const g = tw(name)
  return {
    light: {
      background: g(50),
      foreground: g(900),
      card: "#FFFFFF",
      "card-foreground": g(900),
      popover: "#FFFFFF",
      "popover-foreground": g(900),
      secondary: g(100),
      "secondary-foreground": g(900),
      muted: g(100),
      "muted-foreground": g(600),
      accent: g(100),
      "accent-foreground": g(900),
      border: g(200),
      input: g(200),
      "chart-2": g(400),
      "chart-3": g(500),
      "chart-4": g(600),
      "chart-5": g(700),
      sidebar: g(100),
      "sidebar-foreground": g(900),
      "sidebar-border": g(200),
      invert: g(900),
      "invert-foreground": g(50),
    },
    dark: {
      background: g(950),
      foreground: g(100),
      card: g(900),
      "card-foreground": g(100),
      popover: g(900),
      "popover-foreground": g(100),
      secondary: g(800),
      "secondary-foreground": g(100),
      muted: g(800),
      "muted-foreground": g(400),
      accent: g(800),
      "accent-foreground": g(100),
      border: g(800),
      input: g(800),
      "chart-2": g(600),
      "chart-3": g(500),
      "chart-4": g(400),
      "chart-5": g(300),
      sidebar: g(900),
      "sidebar-foreground": g(100),
      "sidebar-border": g(800),
      invert: g(700),
      "invert-foreground": g(50),
    },
  }
}

export const statusVars = {
  light: {
    destructive: tw("red")(800),
    "destructive-foreground": tw("red")(900),
    success: tw("green")(500),
    "success-foreground": tw("green")(800),
    warning: tw("amber")(500),
    "warning-foreground": tw("amber")(800),
    info: tw("sky")(500),
    "info-foreground": tw("sky")(800),
  },
  dark: {
    destructive: tw("red")(300),
    "destructive-foreground": tw("red")(300),
    success: tw("green")(400),
    "success-foreground": tw("green")(400),
    warning: tw("amber")(400),
    "warning-foreground": tw("amber")(400),
    info: tw("sky")(400),
    "info-foreground": tw("sky")(400),
  },
}

export const shared = {
  light: { radius: "0.5rem" },
  dark: {},
}
