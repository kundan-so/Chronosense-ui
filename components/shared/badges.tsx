import { Badge } from "@/components/ui/badge"
import type { AlertStatus, AlertType, PredictionStatus, Severity } from "@/lib/types"

export const ALERT_TYPE_LABELS: Record<AlertType, string> = {
  fall: "Fall / injury",
  fight: "Fight",
  distress: "Distress",
  "unknown-person": "Unknown person",
  fidgeting: "Fidgeting",
}

const sevClass: Record<Severity, string> = {
  critical: "bg-destructive text-white",
  high: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  medium: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  low: "bg-muted text-muted-foreground",
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <Badge variant="outline" className={`border-0 capitalize ${sevClass[severity]}`}>
      {severity}
    </Badge>
  )
}

export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  const variant = status === "open" ? "destructive" : status === "acknowledged" ? "secondary" : "outline"
  return (
    <Badge variant={variant} className="capitalize">
      {status}
    </Badge>
  )
}

export function PredictionStatusBadge({ status }: { status: PredictionStatus }) {
  const label = { auto: "AI · unverified", verified: "Verified", corrected: "Corrected" }[status]
  return <Badge variant={status === "auto" ? "secondary" : status === "verified" ? "default" : "outline"}>{label}</Badge>
}

export function ScoreBar({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  const color = score >= 0.85 ? "bg-emerald-500" : score >= 0.7 ? "bg-amber-500" : "bg-destructive"
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{pct}%</span>
    </div>
  )
}
