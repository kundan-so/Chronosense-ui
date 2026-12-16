"use client"

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { useStore } from "@/components/providers/app-store"
import { ALERT_TYPE_LABELS, AlertStatusBadge, SeverityBadge } from "@/components/shared/badges"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { LinkButton } from "@/components/shared/link-button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { attendanceTrend, cameras, engagementByClass } from "@/lib/mock/data"

const attendanceConfig = {
  present: { label: "Present %", color: "var(--series-1)" },
  late: { label: "Late %", color: "var(--series-4)" },
} satisfies ChartConfig

const engagementConfig = {
  excited: { label: "Excited", color: "var(--series-3)" },
  neutral: { label: "Neutral", color: "var(--series-1)" },
  bored: { label: "Bored", color: "var(--series-2)" },
} satisfies ChartConfig

export default function DashboardPage() {
  const { alerts, students, classes, predictions, can } = useStore()
  const open = alerts.filter((a) => a.status === "open")
  const critical = open.find((a) => a.severity === "critical")
  const unverified = predictions.filter((p) => p.status === "auto").length
  const online = cameras.filter((c) => c.status === "online").length

  const kpis = [
    { label: "Present today", value: "93%", hint: `${Math.round(students.length * 0.93)} of ${students.length} students` },
    { label: "Open alerts", value: String(open.length), hint: `${alerts.length} total today` },
    { label: "Avg engagement", value: "71%", hint: "+3% vs last week" },
    { label: "Cameras online", value: `${online}/${cameras.length}`, hint: "1 needs attention" },
  ]

  return (
    <ModuleGuard module="dashboard">
      <PageHeader title="Dashboard" description="School-wide view of attendance, behaviour and safety." />

      {critical && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4">
          <div>
            <p className="font-medium text-destructive">Emergency · {ALERT_TYPE_LABELS[critical.type]}</p>
            <p className="text-sm text-muted-foreground">
              {critical.description} · {critical.time}
            </p>
          </div>
          {can("alerts") && (
            <LinkButton href="/alerts" variant="destructive">
              Respond now
            </LinkButton>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardHeader>
              <CardDescription>{k.label}</CardDescription>
              <CardTitle className="font-heading text-3xl">{k.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">{k.hint}</CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance trend</CardTitle>
            <CardDescription>Last 7 school days</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={attendanceConfig} className="h-64 w-full">
              <AreaChart data={attendanceTrend}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis domain={[80, 100]} tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area dataKey="present" type="monotone" fill="var(--color-present)" fillOpacity={0.2} stroke="var(--color-present)" />
                <Area dataKey="late" type="monotone" fill="var(--color-late)" fillOpacity={0.2} stroke="var(--color-late)" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Engagement by class</CardTitle>
            <CardDescription>Emotion mix from today&apos;s sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={engagementConfig} className="h-64 w-full">
              <BarChart data={engagementByClass}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="class" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="excited" stackId="a" fill="var(--color-excited)" />
                <Bar dataKey="neutral" stackId="a" fill="var(--color-neutral)" />
                <Bar dataKey="bored" stackId="a" fill="var(--color-bored)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent alerts</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col divide-y">
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{ALERT_TYPE_LABELS[a.type]}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.time} · {a.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <SeverityBadge severity={a.severity} />
                  <AlertStatusBadge status={a.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Needs review</CardTitle>
            <CardDescription>AI attendance awaiting teacher check</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="font-heading text-3xl font-semibold">{unverified}</p>
            <p className="text-xs text-muted-foreground">across {classes.length} classes</p>
            {can("attendance") && (
              <LinkButton href="/attendance" variant="outline">
                Review predictions
              </LinkButton>
            )}
          </CardContent>
        </Card>
      </div>
    </ModuleGuard>
  )
}
