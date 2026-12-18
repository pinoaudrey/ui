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
    try {
      await syncOnce()
      setStatus("synced")
    } catch {
      setStatus("failed")
    }
  }

  if (status === "synced") {
    // The Retry button that had focus is gone, so focus moves here and the status is read out.
    return (
      <div role="status" tabIndex={-1} ref={(el) => el?.focus()} className="outline-none">
        <EmptyState
          icon={CheckCircle2Icon}
          title="Synced"
          description="Your data is up to date."
          className="border"
        />
      </div>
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
