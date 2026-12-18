import { CalendarIcon, CompassIcon, ListIcon, SettingsIcon } from "lucide-react"

import { ThemeControls } from "@/components/showcase/theme-controls"
import { Watchlist } from "@/components/showcase/watchlist"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const nav = [
  { label: "Watchlist", icon: ListIcon, active: true },
  { label: "Diary", icon: CalendarIcon, active: false },
  { label: "Discover", icon: CompassIcon, active: false },
  { label: "Settings", icon: SettingsIcon, active: false },
]

export default function ShowcasePage() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-1.5">
            <span
              aria-hidden
              className="flex size-6 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
            >
              t
            </span>
            <span className="text-sm font-semibold tracking-tight">tv-diary</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {nav.map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton isActive={item.active} aria-current={item.active ? "page" : undefined}>
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="my-auto hidden h-4 sm:block" />
          <span className="hidden truncate text-sm text-muted-foreground sm:inline">pino ui showcase</span>
          <div className="ml-auto">
            <ThemeControls />
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl min-w-0 p-4 sm:p-6">
          <Watchlist />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
