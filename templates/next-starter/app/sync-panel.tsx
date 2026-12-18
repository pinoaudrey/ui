"use client"

import { useState } from "react"
import { CheckCircle2Icon, RefreshCwIcon } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ErrorState } from "@/components/error-state"
import { Button } from "@/components/ui/button"

type SyncStatus = "failed" | "syncing" | "synced"

function syncOnce() {
  return new Promise<void>((resolve) => setTimeout(resolve, 600))
}

export function SyncPanel() {
  const [status, setStatus] = useState<SyncStatus>("failed")

  async function retry() {
    setStatus("syncing")
    await syncOnce()
    setStatus("synced")
  }

  if (status === "synced") {
    return (
      <EmptyState
        icon={CheckCircle2Icon}
        title="Synced"
        description="Your data is up to date."
        className="border"
      />
    )
  }

  return (
    <ErrorState
      title="Sync failed"
      description="We could not reach the server. Check your connection, then retry."
      className="border"
      action={
        <Button onClick={retry} disabled={status === "syncing"}>
          <RefreshCwIcon aria-hidden className={status === "syncing" ? "animate-spin" : undefined} />
          {status === "syncing" ? "Retrying" : "Retry"}
        </Button>
      }
    />
  )
}
