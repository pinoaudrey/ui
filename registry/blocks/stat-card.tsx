import type { ReactNode } from "react"
import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { Badge } from "@/components/reui/badge"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"

type Direction = "up" | "down" | "flat"
type Tone = "positive" | "negative" | "neutral"

export interface StatCardChange {
  /** The words of the change, for example "+3 this week". Screen readers read only this. */
  label: string
  direction: Direction
  /** Whether the change is good news. Defaults to up = positive, down = negative. */
  tone?: Tone
}

export interface StatCardProps {
  label: ReactNode
  value: ReactNode
  change?: StatCardChange
  hint?: ReactNode
  className?: string
}

const directionIcon = { up: TrendingUpIcon, down: TrendingDownIcon, flat: MinusIcon }
const defaultTone: Record<Direction, Tone> = { up: "positive", down: "negative", flat: "neutral" }
const toneVariant = { positive: "success-light", negative: "destructive-light", neutral: "outline" } as const

export function StatCard({ label, value, change, hint, className }: StatCardProps) {
  const ChangeIcon = change && directionIcon[change.direction]
  return (
    <Card size="sm" className={className}>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          {change && ChangeIcon && (
            <Badge variant={toneVariant[change.tone ?? defaultTone[change.direction]]}>
              <ChangeIcon aria-hidden />
              {change.label}
            </Badge>
          )}
        </div>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}
