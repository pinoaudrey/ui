import type { ReactElement, ReactNode } from "react"
import { TriangleAlertIcon, type LucideIcon } from "lucide-react"

import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export interface ErrorStateProps {
  title: ReactNode
  /** What went wrong and what the action does. */
  description: ReactNode
  /** The fix, for example a Retry button. Every problem message carries its fix, so it is required and cannot be null. */
  action: ReactElement
  secondaryAction?: ReactElement
  icon?: LucideIcon
  className?: string
}

export function ErrorState({
  title,
  description,
  action,
  secondaryAction,
  icon: Icon = TriangleAlertIcon,
  className,
}: ErrorStateProps) {
  return (
    <Empty role="alert" className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon" className="bg-destructive/10 text-destructive dark:bg-destructive/20">
          <Icon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row flex-wrap justify-center">
        {action}
        {secondaryAction}
      </EmptyContent>
    </Empty>
  )
}
