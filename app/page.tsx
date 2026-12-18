import { CalendarIcon, CompassIcon, ListIcon, SettingsIcon } from "lucide-react"

import { ThemeControls } from "@/components/showcase/theme-controls"
import { Watchlist } from "@/components/showcase/watchlist"
import { AppShell, type AppShellNavItem } from "@/registry/blocks/app-shell"

const nav: AppShellNavItem[] = [
  { label: "Watchlist", href: "#watchlist", icon: ListIcon, active: true },
  { label: "Diary", href: "#diary", icon: CalendarIcon },
  { label: "Discover", href: "#discover", icon: CompassIcon },
  { label: "Settings", href: "#settings", icon: SettingsIcon },
]

const brand = (
  <div className="flex items-center gap-2 px-2 py-1.5">
    <span
      aria-hidden
      className="flex size-6 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
    >
      t
    </span>
    <span className="text-sm font-semibold tracking-tight">tv-diary</span>
  </div>
)

export default function ShowcasePage() {
  return (
    <AppShell brand={brand} nav={nav} title="pino ui showcase" actions={
        <div id="settings">
          <ThemeControls />
        </div>
      }>
      <Watchlist />
    </AppShell>
  )
}
