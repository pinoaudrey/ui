"use client"

import { useSyncExternalStore } from "react"
import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { accents, grays } from "@/lib/palettes"
import {
  applyTheme,
  isAccentName,
  isGrayName,
  parseTheme,
  serverThemeSnapshot,
  subscribeTheme,
  themeSnapshot,
} from "@/lib/theme"
import { cn } from "@/lib/utils"

type Option = { name: string; label: string; swatchClass: string }

function OptionLabel({ option }: { option: Option | undefined }) {
  if (!option) return null
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", option.swatchClass)} />
      <span className="truncate">{option.label}</span>
    </span>
  )
}

function ThemeSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly Option[]
  onChange: (value: string) => void
}) {
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger aria-label={label} size="sm" className="w-26 min-[390px]:w-28 sm:w-32">
        <SelectValue>{(v: string) => <OptionLabel option={options.find((o) => o.name === v)} />}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.name} value={o.name}>
            <OptionLabel option={o} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function ThemeControls() {
  const theme = parseTheme(useSyncExternalStore(subscribeTheme, themeSnapshot, serverThemeSnapshot))

  return (
    <div className="flex items-center gap-2">
      <ThemeSelect
        label="Accent"
        value={theme.accent}
        options={accents}
        onChange={(accent) => isAccentName(accent) && applyTheme({ ...theme, accent })}
      />
      <ThemeSelect
        label="Gray"
        value={theme.gray}
        options={grays}
        onChange={(gray) => isGrayName(gray) && applyTheme({ ...theme, gray })}
      />
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => applyTheme({ ...theme, mode: theme.mode === "dark" ? "light" : "dark" })}
        aria-label={theme.mode === "dark" ? "Use light mode" : "Use dark mode"}
      >
        {theme.mode === "dark" ? <SunIcon /> : <MoonIcon />}
      </Button>
    </div>
  )
}
