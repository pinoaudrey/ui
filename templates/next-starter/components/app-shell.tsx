import type { ElementType, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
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

export interface AppShellNavItem {
  label: string
  href: string
  icon: LucideIcon
  active?: boolean
}

export interface AppShellProps {
  brand: ReactNode
  nav: AppShellNavItem[]
  navLabel?: string
  title?: ReactNode
  actions?: ReactNode
  sidebarFooter?: ReactNode
  /** The element for each nav link, for example Next's `Link`. */
  linkComponent?: ElementType
  defaultOpen?: boolean
  children: ReactNode
}

export function AppShell({
  brand,
  nav,
  navLabel = "Main",
  title,
  actions,
  sidebarFooter,
  linkComponent: Link = "a",
  defaultOpen = true,
  children,
}: AppShellProps) {
  return (
    <SidebarProvider defaultOpen={defaultOpen} className="[html:has(&)]:scroll-pt-16">
      <Sidebar>
        <SidebarHeader>{brand}</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <nav aria-label={navLabel}>
                <SidebarMenu>
                  {nav.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={item.active}
                        render={<Link href={item.href} aria-current={item.active ? "page" : undefined} />}
                      >
                        <item.icon aria-hidden />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </nav>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        {sidebarFooter && <SidebarFooter>{sidebarFooter}</SidebarFooter>}
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger />
          {title && (
            <>
              <Separator orientation="vertical" className="my-auto hidden h-4 sm:block" />
              <div className="hidden min-w-0 truncate text-sm text-muted-foreground sm:block">{title}</div>
            </>
          )}
          {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
        <div className="mx-auto w-full max-w-5xl min-w-0 flex-1 p-4 sm:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
