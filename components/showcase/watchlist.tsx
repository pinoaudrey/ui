"use client"

import { useMemo, useState } from "react"
import { useTable, type ColumnDef, type PaginationState } from "@tanstack/react-table"
import {
  CircleXIcon,
  DownloadIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  TvIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/reui/badge"
import { DataGrid, DataGridContainer, dataGridFeatures, type DataGridFeatures } from "@/components/reui/data-grid/data-grid"
import { DataGridPagination } from "@/components/reui/data-grid/data-grid-pagination"
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area"
import { DataGridTable } from "@/components/reui/data-grid/data-grid-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EmptyState } from "@/registry/blocks/empty-state"
import { ErrorState } from "@/registry/blocks/error-state"
import { PageHeader } from "@/registry/blocks/page-header"
import { StatCard, type StatCardProps } from "@/registry/blocks/stat-card"

type Status = "watching" | "finished" | "planned" | "dropped"

interface Show {
  id: string
  title: string
  service: string
  status: Status
  added: string
}

const shows: Show[] = [
  { id: "1", title: "Severance", service: "Apple TV+", status: "watching", added: "Dec 12" },
  { id: "2", title: "The Traitors", service: "Peacock", status: "finished", added: "Dec 3" },
  { id: "3", title: "Slow Horses", service: "Apple TV+", status: "dropped", added: "Nov 28" },
  { id: "4", title: "Survivor", service: "Paramount+", status: "watching", added: "Nov 20" },
  { id: "5", title: "The Bear", service: "Hulu", status: "finished", added: "Nov 9" },
  { id: "6", title: "Shrinking", service: "Apple TV+", status: "planned", added: "Oct 30" },
]

const services = ["All services", ...Array.from(new Set(shows.map((s) => s.service)))]

const statusBadge: Record<
  Status,
  { label: string; variant: "info-light" | "success-light" | "destructive-light" | "outline"; icon?: LucideIcon }
> = {
  watching: { label: "Watching", variant: "info-light" },
  finished: { label: "Finished", variant: "success-light" },
  planned: { label: "Planned", variant: "outline" },
  dropped: { label: "Dropped", variant: "destructive-light", icon: CircleXIcon },
}

const stats: StatCardProps[] = [
  { label: "On watchlist", value: "24", change: { label: "+3 this week", direction: "up" } },
  { label: "Watching now", value: "5", change: { label: "No change", direction: "flat" } },
  {
    label: "Finished this year",
    value: "31",
    change: { label: "-2 vs last year", direction: "down" },
    hint: (
      <a href="#diary" className="font-medium text-primary-text underline-offset-4 hover:underline">
        Open the diary
      </a>
    ),
  },
]

const columns: ColumnDef<DataGridFeatures, Show>[] = [
  { accessorKey: "title", header: "Show", size: 200 },
  { accessorKey: "service", header: "Service", size: 140 },
  {
    accessorKey: "status",
    header: "Status",
    size: 120,
    cell: ({ row }) => {
      const badge = statusBadge[row.original.status]
      return (
        <Badge variant={badge.variant}>
          {badge.icon && <badge.icon aria-hidden />}
          {badge.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: "added",
    header: "Added",
    size: 90,
    meta: { headerClassName: "text-right", cellClassName: "text-right tabular-nums text-muted-foreground" },
  },
]

export function Watchlist() {
  const [query, setQuery] = useState("")
  const [service, setService] = useState(services[0])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })

  const rows = useMemo(
    () =>
      shows.filter(
        (s) =>
          s.title.toLowerCase().includes(query.trim().toLowerCase()) &&
          (service === services[0] || s.service === service)
      ),
    [query, service]
  )

  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: rows,
    getRowId: (row: Show) => row.id,
    state: { pagination },
    onPaginationChange: setPagination,
  })

  function clearFilters() {
    setQuery("")
    setService(services[0])
    setPagination((p) => ({ ...p, pageIndex: 0 }))
  }

  return (
    <div id="watchlist" className="flex flex-col gap-8">
      <PageHeader
        title="Watchlist"
        description="Shows you plan to start next."
        actions={
          <>
            <Button variant="outline">
              <DownloadIcon data-icon="inline-start" />
              Export
            </Button>
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add show
            </Button>
          </>
        }
      />

      <section aria-label="Totals" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={String(stat.label)} {...stat} />
        ))}
      </section>

      <DataGrid
        table={table}
        recordCount={rows.length}
        emptyMessage={
          <div className="flex flex-col items-center gap-2 py-4">
            <span>No shows match these filters.</span>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        }
      >
        <section aria-label="Shows" className="overflow-hidden rounded-xl border bg-card shadow-xs">
          <div className="flex min-w-0 items-center gap-2 border-b p-3">
            <div className="relative min-w-0 flex-1">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label="Search shows"
                placeholder="Search shows"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPagination((p) => ({ ...p, pageIndex: 0 }))
                }}
                className="pl-8"
              />
            </div>
            <Select
              value={service}
              onValueChange={(v) => {
                if (!v) return
                setService(v)
                setPagination((p) => ({ ...p, pageIndex: 0 }))
              }}
            >
              <SelectTrigger aria-label="Service" className="w-36 shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {services.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DataGridContainer>
            <DataGridScrollArea>
              <DataGridTable />
            </DataGridScrollArea>
          </DataGridContainer>
          <div className="border-t px-3 py-2">
            <DataGridPagination sizes={[5, 10]} />
          </div>
        </section>
      </DataGrid>

      <section aria-label="States" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card id="diary">
          <CardHeader>
            <CardTitle>Diary</CardTitle>
            <CardDescription>Empty state</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={TvIcon}
              title="Start your diary"
              description="Log an episode to see it here."
              action={<Button variant="outline">Log an episode</Button>}
            />
          </CardContent>
        </Card>
        <Card id="discover">
          <CardHeader>
            <CardTitle>Discover</CardTitle>
            <CardDescription>Error state</CardDescription>
          </CardHeader>
          <CardContent>
            <ErrorState
              title="Couldn't load Discover"
              description="The TMDB request timed out. Your list is safe. Retry to load it again."
              action={
                <Button variant="outline">
                  <RefreshCwIcon data-icon="inline-start" />
                  Retry
                </Button>
              }
            />
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
