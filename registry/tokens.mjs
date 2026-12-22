// The shadcn CLI makes a color utility only for a light value that starts with a color or contains `--color-`.
// For any other value it writes a variable that points at itself. The fallback keeps these two on the right side of that test.
export const textColor = "var(--foreground, var(--color-zinc-900))"
export const pageColor = "var(--background, var(--color-zinc-50))"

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
  forest: {
    label: "Forest",
    hue: "green",
    color: tw("green"),
    // The green 400 stop is too bright for a button on a dark page. `mark` is for text, outlines, and soft surfaces.
    dark: { button: "#15803D", mark: "#4CC381" },
  },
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
// An accent with its own `dark` colors skips the picker in dark mode. Its button has white text.
export const ownDarkButton = { own: true, text: "light" }

// The hover of the primary button, as a mix over the live --primary, so an app theme gets a hover of its own color.
// It moves away from the text color, so the hover never lowers the text contrast.
export const primaryHover = {
  light: "color-mix(in srgb, var(--primary) 85%, var(--color-black))",
  dark: "color-mix(in srgb, var(--primary) 80%, var(--color-white))",
  mono: `color-mix(in srgb, var(--primary) 80%, ${pageColor})`,
}

export const baseLayer = {
  "*": { "@apply border-border outline-ring": {} },
  html: { "@apply font-sans": {} },
  body: { "@apply bg-background text-foreground antialiased": {} },
  // The CLI compares selectors as text. This line break matches the apps that already have the rule.
  'button:not(:disabled),\n  [role="button"]:not(:disabled)': { cursor: "pointer" },
}

export const theme = {
  "font-sans": 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif',
  "font-heading": 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif',
  "font-mono": 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  // Both follow --radius, so an app that sets it rounds every size.
  "radius-xs": "calc(var(--radius) * 0.25)",
  "radius-xl": "calc(var(--radius) * 1.5)",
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
      // The edge of a field, a select, a checkbox, and an outline control. --input stays a fill tint, so it can stay light.
      field: `color-mix(in srgb, ${g(400)} 50%, ${g(500)})`,
      "chart-2": g(400),
      "chart-3": g(500),
      "chart-4": g(600),
      "chart-5": g(700),
      sidebar: g(100),
      "sidebar-foreground": g(900),
      "sidebar-border": g(200),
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
      field: g(500),
      "chart-2": g(600),
      "chart-3": g(500),
      "chart-4": g(400),
      "chart-5": g(300),
      sidebar: g(900),
      "sidebar-foreground": g(100),
      "sidebar-border": g(800),
    },
  }
}

// @pino/stat-card carries these too, so they win over the colors that the ReUI badge brings.
// They must not depend on the gray: `invert` is a mix of the page tokens for that reason.
export const statusVars = {
  light: {
    invert: textColor,
    "invert-foreground": pageColor,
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
    invert: "color-mix(in srgb, var(--foreground) 25%, var(--background))",
    "invert-foreground": "var(--foreground)",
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
  // The unit is needed: min(0, 10px) is not valid CSS, and the small controls use it.
  light: { radius: "0rem" },
  dark: {},
}
