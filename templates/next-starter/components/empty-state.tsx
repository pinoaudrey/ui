import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export interface EmptyStateProps {
  icon: LucideIcon
  title: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, action, className }: EmptyStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}
