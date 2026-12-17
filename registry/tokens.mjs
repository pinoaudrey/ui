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
  walnut: {
    label: "Walnut",
    color: ramp(["#F8F5F2", "#EDE5DD", "#DCCBBB", "#C6AA91", "#AE8868", "#946C4D", "#79573E", "#614634", "#4F3A2C", "#403025"]),
  },
  coffee: {
    label: "Coffee",
    color: ramp(["#F6F3F1", "#E9E1DC", "#D4C4B9", "#B9A08F", "#9C7D69", "#81624F", "#694F40", "#563F35", "#46352D", "#3A2C26"]),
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

export const lightButtonStops = [600, 700, 800]
export const darkButtonStops = [400, 300]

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
