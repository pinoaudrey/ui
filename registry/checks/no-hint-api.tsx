// A typecheck guard, not a runtime file: `pnpm typecheck` fails if a block starts to take hint text again.
import { InboxIcon } from "lucide-react"

import { EmptyState } from "@/registry/blocks/empty-state"
import { PageHeader } from "@/registry/blocks/page-header"
import { StatCard } from "@/registry/blocks/stat-card"

export const header = <PageHeader title="Lists" />
// @ts-expect-error A page title takes no description.
export const headerHint = <PageHeader title="Lists" description="All your lists." />

export const stat = <StatCard label="Items" value="24" />
// @ts-expect-error A stat takes no hint line.
export const statHint = <StatCard label="Items" value="24" hint="Up from last week" />

export const empty = <EmptyState icon={InboxIcon} title="No items" />
// @ts-expect-error An empty state takes no explaining body.
export const emptyHint = <EmptyState icon={InboxIcon} title="No items" description="Add one to start." />
