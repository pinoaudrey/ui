import type { ReactNode } from "react"
import { MinusIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { Badge } from "@/components/reui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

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
  className?: string
}

const directionIcon = { up: TrendingUpIcon, down: TrendingDownIcon, flat: MinusIcon }
const defaultTone: Record<Direction, Tone> = { up: "positive", down: "negative", flat: "neutral" }
const toneVariant = { positive: "success-light", negative: "destructive-light", neutral: "outline" } as const

function ChangeBadge({ change }: { change: StatCardChange }) {
  const Icon = directionIcon[change.direction]
  return (
    <Badge radius="full" variant={toneVariant[change.tone ?? defaultTone[change.direction]]}>
      <Icon aria-hidden />
      {change.label}
    </Badge>
  )
}

export function StatCard({ label, value, change, className }: StatCardProps) {
  return (
    <Card size="sm" className={className}>
      <CardHeader>
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
        {change && <ChangeBadge change={change} />}
      </CardContent>
    </Card>
  )
}
