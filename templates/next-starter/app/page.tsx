import Link from "next/link"
import { HomeIcon, InboxIcon, ListIcon, PlusIcon, SettingsIcon } from "lucide-react"

import { AppShell } from "@/components/app-shell"
import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Button } from "@/components/ui/button"

import { SyncPanel } from "./sync-panel"

const nav = [
  { label: "Overview", href: "/", icon: HomeIcon, active: true },
  { label: "Items", href: "#items", icon: ListIcon },
  { label: "Settings", href: "#settings", icon: SettingsIcon },
]

export default function Home() {
  return (
    <AppShell
      brand={<span className="px-2 text-sm font-semibold">My app</span>}
      nav={nav}
      title="Overview"
      linkComponent={Link}
    >
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Overview"
          description="An example page. Replace it with your own."
          actions={
            <Button>
              <PlusIcon aria-hidden />
              Add item
            </Button>
          }
        />

        <section aria-label="Stats" className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Items" value="24" change={{ label: "+3 this week", direction: "up" }} />
          <StatCard label="Done" value="18" hint="75% of all items" />
          <StatCard label="Overdue" value="2" change={{ label: "+1 since Monday", direction: "up", tone: "negative" }} />
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section id="items" aria-label="Recent items">
            <EmptyState
              icon={InboxIcon}
              title="No items yet"
              description="Items you add show up here."
              className="border"
              action={
                <Button variant="outline">
                  <PlusIcon aria-hidden />
                  Add item
                </Button>
              }
            />
          </section>
          <section aria-label="Sync">
            <SyncPanel />
          </section>
        </div>

        <section id="settings" className="flex flex-col gap-2 text-sm">
          <h2 className="font-semibold">Next steps</h2>
          <ul>
            <li>
              Change the accent and the gray with one command each (see the README).
            </li>
            <li>
              Add blocks from the <a href="https://ui.audreyleepino.com">pino ui registry</a>.
            </li>
            <li>Delete this page and build your own.</li>
          </ul>
        </section>
      </div>
    </AppShell>
  )
}
