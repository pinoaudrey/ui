"use client"

import { useSyncExternalStore } from "react"
import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { palettes } from "@/lib/palettes"
import {
  applyTheme,
  isPaletteName,
  parseTheme,
  serverThemeSnapshot,
  subscribeTheme,
  themeSnapshot,
} from "@/lib/theme"
import { cn } from "@/lib/utils"

export function ThemeControls() {
  const { palette, mode } = parseTheme(
    useSyncExternalStore(subscribeTheme, themeSnapshot, serverThemeSnapshot)
  )

  function choosePalette(values: string[]) {
    const next = values[0]
    if (isPaletteName(next)) applyTheme(next, mode)
  }

  function toggleMode() {
    applyTheme(palette, mode === "dark" ? "light" : "dark")
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <ToggleGroup
        aria-label="Palette"
        variant="outline"
        size="sm"
        spacing={1}
        value={[palette]}
        onValueChange={choosePalette}
        className="min-w-0 overflow-x-auto"
      >
        {palettes.map((p) => (
          <ToggleGroupItem key={p.name} value={p.name} aria-label={p.label}>
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", p.swatchClass)} />
            <span className="hidden lg:inline">{p.label}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Button
        variant="outline"
        size="icon-sm"
        onClick={toggleMode}
        aria-label={mode === "dark" ? "Use light mode" : "Use dark mode"}
      >
        {mode === "dark" ? <SunIcon /> : <MoonIcon />}
      </Button>
    </div>
  )
}
