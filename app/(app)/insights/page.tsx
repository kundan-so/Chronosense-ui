"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard } from "@/components/analytics/chart-card"
import { FilterBar } from "@/components/analytics/filter-bar"
import { useStore } from "@/components/providers/app-store"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DEFAULT_FILTERS, getAnalytics, type Filters } from "@/lib/mock/analytics"
import { cn } from "@/lib/utils"

/* Colours follow the entity, not the rank (see globals.css --series-*). */
const emotionCfg = {
  excited: { label: "Excited", color: "var(--series-3)" },
  neutral: { label: "Neutral", color: "var(--series-1)" },
  bored: { label: "Bored", color: "var(--series-2)" },
} satisfies ChartConfig

const attendanceCfg = {
  present: { label: "Present", color: "var(--series-1)" },
  late: { label: "Late", color: "var(--series-4)" },
  absent: { label: "Absent", color: "var(--series-2)" },
} satisfies ChartConfig

const behaviourCfg = {
  fidgeting: { label: "Fidgeting", color: "var(--series-1)" },
  nervous: { label: "Nervous", color: "var(--series-2)" },
  distracted: { label: "Distracted", color: "var(--series-3)" },
  drowsy: { label: "Drowsy", color: "var(--series-4)" },
  disruptive: { label: "Disruptive", color: "var(--series-5)" },
} satisfies ChartConfig

const severityCfg = {
  critical: { label: "Critical", color: "var(--destructive)" },
  high: { label: "High", color: "var(--series-2)" },
  medium: { label: "Medium", color: "var(--series-4)" },
  low: { label: "Low", color: "var(--series-1)" },
} satisfies ChartConfig

const one = (label: string, color = "var(--series-1)") => ({ v: { label, color } }) satisfies ChartConfig

const grid = <CartesianGrid vertical={false} strokeDasharray="3 3" />
const xAxis = <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={24} />
const yPct = (domain: [number, number] = [0, 100]) => (
  <YAxis domain={domain} tickLine={false} axisLine={false} width={36} tickFormatter={(v) => `${v}%`} />
)

function Kpi({
  label,
  value,
  unit,
  delta,
  goodWhen,
  hint,
}: {
  label: string
  value: number
  unit?: string
  delta: number
  goodWhen: "up" | "down"
  hint: string
}) {
  const up = delta > 0
  const flat = delta === 0
  const good = flat ? true : (up && goodWhen === "up") || (!up && goodWhen === "down")
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-heading text-3xl tabular-nums">
          {value}
          {unit && <span className="ml-0.5 text-lg font-normal text-muted-foreground">{unit}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-2 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
            good ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-destructive/15 text-destructive",
          )}
        >
          {!flat && <HugeiconsIcon icon={up ? ArrowUp01Icon : ArrowDown01Icon} className="size-3" />}
          {Math.abs(delta)}
          {unit === "%" ? " pts" : ""}
        </span>
        <span className="text-muted-foreground">{hint}</span>
      </CardContent>
    </Card>
  )
}

function Heatmap({ rows, days }: { rows: { period: string; cells: (number | null)[] }[]; days: string[] }) {
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[440px] grid-cols-[52px_repeat(6,1fr)] gap-1 text-xs">
        <div />
        {days.map((d) => (
          <div key={d} className="pb-1 text-center text-muted-foreground">{d}</div>
        ))}
        {rows.map((r) => (
          <div key={r.period} className="contents">
            <div className="flex items-center text-muted-foreground">{r.period}</div>
            {r.cells.map((v, i) =>
              v === null ? (
                <div key={i} className="rounded-md bg-muted/40 py-2 text-center text-muted-foreground/50">–</div>
              ) : (
                <div
                  key={i}
                  title={`${days[i]} ${r.period} · engagement ${v}%`}
                  className="rounded-md py-2 text-center font-medium tabular-nums"
                  style={{
                    background: `color-mix(in oklab, var(--series-1) ${Math.round(((v - 35) / 50) * 85) + 10}%, var(--background))`,
                    color: v > 62 ? "white" : "var(--foreground)",
                  }}
                >
                  {v}
                </div>
              ),
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        Low
        <div className="h-2 w-28 rounded-full" style={{ background: "linear-gradient(90deg, color-mix(in oklab, var(--series-1) 10%, var(--background)), var(--series-1))" }} />
        High engagement
      </div>
    </div>
  )
}

export default function InsightsPage() {
  const { classes, teachers } = useStore()
  const [filters, setFilters] = React.useState<Filters>(DEFAULT_FILTERS)
  const d = React.useMemo(() => getAnalytics(filters, classes, teachers), [filters, classes, teachers])
  const classActive = (id: string) =>
    filters.classId !== "all"
      ? filters.classId === id
      : filters.teacherId === "all" || classes.find((c) => c.id === id)?.teacherId === filters.teacherId
  const prevLabel = `vs previous ${filters.range} days`
  const teacherName = teachers.find((t) => t.id === filters.teacherId)?.name
  const scope =
    filters.classId !== "all"
      ? `class ${classes.find((c) => c.id === filters.classId)?.name}`
      : teacherName
        ? `${teacherName}'s classes`
        : "all classes"
  const trendTable = (keys: string[]) => ({
    columns: [{ key: "date", label: "Date" }, ...keys.map((k) => ({ key: k, label: k[0].toUpperCase() + k.slice(1) }))],
    rows: d.days.map((x) => x as unknown as Record<string, string | number>),
  })

  return (
    <ModuleGuard module="insights">
      <PageHeader title="Insights" description={`Attendance, engagement, behaviour and safety analytics · ${scope}`} />
      <FilterBar value={filters} onChange={setFilters} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Avg attendance" value={d.kpis.attendance.value} unit="%" delta={d.kpis.attendance.delta} goodWhen="up" hint={prevLabel} />
        <Kpi label="Engagement index" value={d.kpis.engagement.value} unit="%" delta={d.kpis.engagement.delta} goodWhen="up" hint={prevLabel} />
        <Kpi label="Alerts raised" value={d.kpis.alerts.value} delta={d.kpis.alerts.delta} goodWhen="down" hint={prevLabel} />
        <Kpi label="Recognition accuracy" value={d.kpis.accuracy.value} unit="%" delta={d.kpis.accuracy.delta} goodWhen="up" hint={prevLabel} />
        <Kpi label="Teacher corrections" value={d.kpis.corrections.value} delta={d.kpis.corrections.delta} goodWhen="down" hint={prevLabel} />
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="engagement">Engagement &amp; behaviour</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="safety">Safety</TabsTrigger>
          <TabsTrigger value="ai">AI quality</TabsTrigger>
        </TabsList>

        {/* ───────── Overview ───────── */}
        <TabsContent value="overview" className="mt-4 grid gap-4 lg:grid-cols-3">
          <ChartCard className="lg:col-span-2" title="Engagement trend" description="Share of time students looked excited, neutral or bored" table={trendTable(["excited", "neutral", "bored"])}>
            <ChartContainer config={emotionCfg} className="h-72 w-full">
              <AreaChart data={d.days} stackOffset="expand">
                {grid}
                {xAxis}
                <YAxis tickLine={false} axisLine={false} width={36} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                {(["excited", "neutral", "bored"] as const).map((k) => (
                  <Area key={k} dataKey={k} type="monotone" stackId="e" fill={`var(--color-${k})`} fillOpacity={0.85} stroke="var(--background)" strokeWidth={2} />
                ))}
              </AreaChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard title="Emotion mix" description={`Average over last ${filters.range} days`} table={{ columns: [{ key: "label", label: "Emotion" }, { key: "value", label: "Share %" }], rows: d.emotion }}>
            <div className="relative">
              <ChartContainer config={emotionCfg} className="mx-auto h-60 w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="key" hideLabel />} />
                  <Pie data={d.emotion} dataKey="value" nameKey="key" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="var(--background)" strokeWidth={2}>
                    {d.emotion.map((e) => (
                      <Cell key={e.key} fill={`var(--color-${e.key})`} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-heading text-3xl font-semibold tabular-nums">{d.emotion[0].value}%</span>
                <span className="text-xs text-muted-foreground">excited</span>
              </div>
            </div>
            <ul className="mt-2 flex justify-center gap-4 text-sm">
              {d.emotion.map((e) => (
                <li key={e.key} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ background: `var(--series-${e.key === "excited" ? 3 : e.key === "neutral" ? 1 : 2})` }} />
                  {e.label} <span className="tabular-nums text-muted-foreground">{e.value}%</span>
                </li>
              ))}
            </ul>
          </ChartCard>

          <ChartCard title="Attendance rate" description="Daily % of students present" table={trendTable(["present", "late", "absent"])}>
            <ChartContainer config={one("Present")} className="h-64 w-full">
              <LineChart data={d.days}>
                {grid}
                {xAxis}
                {yPct([80, 100])}
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line dataKey="present" name="Present" type="monotone" stroke="var(--color-v)" strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }} />
              </LineChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard className="lg:col-span-3" title="Engagement by teacher" description="Engagement index per class teacher (selected teacher highlighted)" table={{ columns: [{ key: "teacher", label: "Teacher" }, { key: "classes", label: "Classes" }, { key: "engagement", label: "Engagement %" }, { key: "bored", label: "Bored %" }, { key: "attendance", label: "Attendance %" }], rows: d.teacherCompare }}>
            <ChartContainer config={{ engagement: { label: "Engagement", color: "var(--series-3)" }, bored: { label: "Bored", color: "var(--series-2)" } }} className="h-64 w-full">
              <BarChart data={d.teacherCompare} layout="vertical" barCategoryGap="28%">
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <YAxis dataKey="teacher" type="category" tickLine={false} axisLine={false} width={110} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="engagement" fill="var(--color-engagement)" radius={[0, 4, 4, 0]}>
                  {d.teacherCompare.map((t) => (
                    <Cell key={t.id} fillOpacity={filters.teacherId === "all" || filters.teacherId === t.id ? 1 : 0.3} />
                  ))}
                </Bar>
                <Bar dataKey="bored" fill="var(--color-bored)" radius={[0, 4, 4, 0]}>
                  {d.teacherCompare.map((t) => (
                    <Cell key={t.id} fillOpacity={filters.teacherId === "all" || filters.teacherId === t.id ? 1 : 0.3} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard className="lg:col-span-2" title="Class comparison" description="Attendance vs engagement index, all classes (selected class highlighted)" table={{ columns: [{ key: "class", label: "Class" }, { key: "attendance", label: "Attendance %" }, { key: "engagement", label: "Engagement %" }], rows: d.classCompare }}>
            <ChartContainer config={{ attendance: { label: "Attendance", color: "var(--series-1)" }, engagement: { label: "Engagement", color: "var(--series-3)" } }} className="h-64 w-full">
              <BarChart data={d.classCompare} barCategoryGap="28%">
                {grid}
                <XAxis dataKey="class" tickLine={false} axisLine={false} />
                {yPct()}
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="attendance" fill="var(--color-attendance)" radius={[4, 4, 0, 0]}>
                  {d.classCompare.map((c) => (
                    <Cell key={c.id} fillOpacity={classActive(c.id) ? 1 : 0.3} />
                  ))}
                </Bar>
                <Bar dataKey="engagement" fill="var(--color-engagement)" radius={[4, 4, 0, 0]}>
                  {d.classCompare.map((c) => (
                    <Cell key={c.id} fillOpacity={classActive(c.id) ? 1 : 0.3} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </ChartCard>
        </TabsContent>

        {/* ───────── Engagement & behaviour ───────── */}
        <TabsContent value="engagement" className="mt-4 grid gap-4 lg:grid-cols-2">
          <ChartCard title="Engagement by period" description="Higher = more engaged. Spot afternoon slumps." table={{ columns: [{ key: "period", label: "Period" }, ...d.days6.map((x) => ({ key: x, label: x }))], rows: d.heat.map((r) => ({ period: r.period, ...Object.fromEntries(r.cells.map((c, i) => [d.days6[i], c !== null ? `${c}%` : null])) })) }}>
            <Heatmap rows={d.heat} days={d.days6} />
          </ChartCard>

          <ChartCard title="Behaviour events" description="Detected by pose & motion analysis" table={{ columns: [{ key: "type", label: "Behaviour" }, { key: "count", label: "Events" }], rows: d.behaviourTotals }}>
            <ChartContainer config={behaviourCfg} className="h-64 w-full">
              <BarChart data={d.behaviourTotals} layout="vertical" barCategoryGap="30%">
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis dataKey="type" type="category" tickLine={false} axisLine={false} width={84} tickFormatter={(v: string) => behaviourCfg[v as keyof typeof behaviourCfg].label} />
                <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="type" />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {d.behaviourTotals.map((b) => (
                    <Cell key={b.type} fill={`var(--color-${b.type})`} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </ChartCard>

          <ChartCard title="Behaviour by class" description="Events per class, stacked by type" table={{ columns: [{ key: "class", label: "Class" }, ...d.behaviourTypes.map((b) => ({ key: b, label: behaviourCfg[b].label }))], rows: d.behaviourByClass }}>
            <ChartContainer config={behaviourCfg} className="h-64 w-full">
              <BarChart data={d.behaviourByClass} barCategoryGap="32%">
                {grid}
                <XAxis dataKey="class" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                {d.behaviourTypes.map((b, i) => (
                  <Bar key={b} dataKey={b} stackId="b" fill={`var(--color-${b})`} stroke="var(--background)" strokeWidth={2} radius={i === d.behaviourTypes.length - 1 ? [4, 4, 0, 0] : 0} />
                ))}
              </BarChart>
            </ChartContainer>
          </ChartCard>

          <Card>
            <CardHeader>
              <CardTitle>Students needing attention</CardTitle>
              <CardDescription>Lowest engagement with the most flags · {scope}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Main signal</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead className="w-24">7-day</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {d.attention.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{classes.find((c) => c.id === s.classId)?.name} · {s.flags} flags</p>
                      </TableCell>
                      <TableCell><Badge variant="secondary">{s.main}</Badge></TableCell>
                      <TableCell className="tabular-nums">{s.score}%</TableCell>
                      <TableCell>
                        <ChartContainer config={one("Score", s.score < 50 ? "var(--series-2)" : "var(--series-1)")} className="h-8 w-24 aspect-auto">
                          <LineChart data={s.trend}>
                            <Line dataKey="v" stroke="var(--color-v)" strokeWidth={2} dot={false} isAnimationActive={false} />
                          </LineChart>
                        </ChartContainer>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ───────── Attendance ───────── */}
        <TabsContent value="attendance" className="mt-4 grid gap-4 lg:grid-cols-3">
          <ChartCard className="lg:col-span-2" title="Daily attendance" description="Present, late and absent share of students" table={trendTable(["present", "late", "absent"])}>
            <ChartContainer config={attendanceCfg} className="h-72 w-full">
              <BarChart data={d.days} barCategoryGap="22%">
                {grid}
                {xAxis}
                {yPct()}
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="present" stackId="a" fill="var(--color-present)" stroke="var(--background)" strokeWidth={2} />
                <Bar dataKey="late" stackId="a" fill="var(--color-late)" stroke="var(--background)" strokeWidth={2} />
                <Bar dataKey="absent" stackId="a" fill="var(--color-absent)" stroke="var(--background)" strokeWidth={2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </ChartCard>
          <ChartCard title="Late arrivals" description="Daily % of students arriving late" table={trendTable(["late"])}>
            <ChartContainer config={one("Late", "var(--series-4)")} className="h-72 w-full">
              <AreaChart data={d.days}>
                {grid}
                {xAxis}
                <YAxis tickLine={false} axisLine={false} width={36} tickFormatter={(v) => `${v}%`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area dataKey="late" name="Late" type="monotone" fill="var(--color-v)" fillOpacity={0.25} stroke="var(--color-v)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </ChartCard>
        </TabsContent>

        {/* ───────── Safety ───────── */}
        <TabsContent value="safety" className="mt-4 grid gap-4 lg:grid-cols-2">
          <ChartCard title="Alerts over time" description="Alerts raised per day" table={trendTable(["alerts"])}>
            <ChartContainer config={one("Alerts", "var(--series-2)")} className="h-72 w-full">
              <AreaChart data={d.days}>
                {grid}
                {xAxis}
                <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area dataKey="alerts" name="Alerts" type="monotone" fill="var(--color-v)" fillOpacity={0.25} stroke="var(--color-v)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </ChartCard>
          <ChartCard title="Alerts by type & severity" description="Severity is shown with a label and colour" table={{ columns: [{ key: "type", label: "Type" }, { key: "critical", label: "Critical" }, { key: "high", label: "High" }, { key: "medium", label: "Medium" }, { key: "low", label: "Low" }], rows: d.alertTypes }}>
            <ChartContainer config={severityCfg} className="h-72 w-full">
              <BarChart data={d.alertTypes} layout="vertical" barCategoryGap="30%">
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis dataKey="type" type="category" tickLine={false} axisLine={false} width={104} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                {(["critical", "high", "medium", "low"] as const).map((k) => (
                  <Bar key={k} dataKey={k} stackId="s" fill={`var(--color-${k})`} stroke="var(--background)" strokeWidth={2} />
                ))}
              </BarChart>
            </ChartContainer>
          </ChartCard>
        </TabsContent>

        {/* ───────── AI quality ───────── */}
        <TabsContent value="ai" className="mt-4 grid gap-4 lg:grid-cols-3">
          <ChartCard title="Recognition accuracy" description="Improves as teacher corrections are fed back" table={trendTable(["accuracy"])}>
            <ChartContainer config={one("Accuracy")} className="h-64 w-full">
              <LineChart data={d.days}>
                {grid}
                {xAxis}
                {yPct([90, 100])}
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line dataKey="accuracy" name="Accuracy" type="monotone" stroke="var(--color-v)" strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }} />
              </LineChart>
            </ChartContainer>
          </ChartCard>
          <ChartCard title="Teacher corrections" description="Wrong-student feedback per day" table={trendTable(["corrections"])}>
            <ChartContainer config={one("Corrections", "var(--series-2)")} className="h-64 w-full">
              <BarChart data={d.days} barCategoryGap="24%">
                {grid}
                {xAxis}
                <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="corrections" name="Corrections" fill="var(--color-v)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </ChartCard>
          <ChartCard title="Confidence distribution" description="Detections by model confidence (%)" table={{ columns: [{ key: "bucket", label: "Confidence" }, { key: "count", label: "Detections" }], rows: d.confidence }}>
            <ChartContainer config={one("Detections", "var(--series-3)")} className="h-64 w-full">
              <BarChart data={d.confidence} barCategoryGap="18%">
                {grid}
                <XAxis dataKey="bucket" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={36} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" name="Detections" fill="var(--color-v)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </ChartCard>
        </TabsContent>
      </Tabs>
    </ModuleGuard>
  )
}
