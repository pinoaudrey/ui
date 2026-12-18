"use client"

import { useMemo, useState } from "react"
import { useTable, type ColumnDef, type PaginationState } from "@tanstack/react-table"
import {
  CircleXIcon,
  DownloadIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  TriangleAlertIcon,
  TvIcon,
  type LucideIcon,
} from "lucide-react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/reui/alert"
import { Badge } from "@/components/reui/badge"
import { DataGrid, DataGridContainer, dataGridFeatures, type DataGridFeatures } from "@/components/reui/data-grid/data-grid"
import { DataGridPagination } from "@/components/reui/data-grid/data-grid-pagination"
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area"
import { DataGridTable } from "@/components/reui/data-grid/data-grid-table"
import { Frame, FrameDescription, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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

const kpis = [
  { label: "On watchlist", value: "24" },
  { label: "Watching now", value: "5" },
  { label: "Finished this year", value: "31" },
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
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-xl font-semibold tracking-tight">Watchlist</h1>
          <p className="text-sm text-muted-foreground">Shows you plan to start next.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button>
            <PlusIcon data-icon="inline-start" />
            Add show
          </Button>
        </div>
      </header>

      <section aria-label="Totals" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} size="sm">
            <CardHeader>
              <CardTitle>{kpi.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{kpi.value}</p>
            </CardContent>
          </Card>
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
      <Frame spacing="default">
        <FramePanel className="flex flex-col gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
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
            <Select value={service} onValueChange={(v) => {
                if (!v) return
                setService(v)
                setPagination((p) => ({ ...p, pageIndex: 0 }))
              }}>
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
        </FramePanel>
        <FramePanel className="p-0">
          <DataGridContainer>
            <DataGridScrollArea>
              <DataGridTable />
            </DataGridScrollArea>
          </DataGridContainer>
        </FramePanel>
        <FramePanel>
          <DataGridPagination sizes={[5, 10]} />
        </FramePanel>
      </Frame>
      </DataGrid>

      <section aria-label="States" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Frame spacing="default">
          <FramePanel>
            <FrameHeader>
              <FrameTitle>Diary</FrameTitle>
              <FrameDescription>Empty state</FrameDescription>
            </FrameHeader>
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <TvIcon />
                </EmptyMedia>
                <EmptyTitle>Start your diary</EmptyTitle>
                <EmptyDescription>Log an episode to see it here.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline">Log an episode</Button>
              </EmptyContent>
            </Empty>
          </FramePanel>
        </Frame>
        <Frame spacing="default">
          <FramePanel>
            <FrameHeader>
              <FrameTitle>Discover</FrameTitle>
              <FrameDescription>Error state</FrameDescription>
            </FrameHeader>
            <Alert variant="destructive">
              <TriangleAlertIcon />
              <AlertTitle>Couldn&apos;t load Discover</AlertTitle>
              <AlertDescription>The TMDB request timed out. Your list is safe.</AlertDescription>
              <AlertAction>
                <Button variant="outline" size="xs">
                  <RefreshCwIcon data-icon="inline-start" />
                  Retry
                </Button>
              </AlertAction>
            </Alert>
          </FramePanel>
        </Frame>
      </section>
    </div>
  )
}
