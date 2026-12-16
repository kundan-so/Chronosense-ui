"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { behaviourCounts, engagementByClass, hourlyEngagement } from "@/lib/mock/data"

const cfg = { count: { label: "Events", color: "var(--chart-2)" } } satisfies ChartConfig

export default function InsightsPage() {
  return (
    <ModuleGuard module="insights">
      <PageHeader title="Insights" description="Engagement, emotion and behaviour patterns across classes." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Behaviour events today</CardTitle>
            <CardDescription>Detected by pose &amp; motion analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={cfg} className="h-64 w-full">
              <BarChart data={behaviourCounts} layout="vertical">
                <CartesianGrid horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={80} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Class mood</CardTitle>
            <CardDescription>Share of time students looked excited / neutral / bored</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {engagementByClass.map((c) => (
              <div key={c.class} className="flex flex-col gap-1">
                <div className="flex justify-between text-sm"><span className="font-medium">{c.class}</span><span className="text-muted-foreground">{c.excited}% excited · {c.bored}% bored</span></div>
                <div className="flex h-3 overflow-hidden rounded-full">
                  <div className="bg-emerald-500" style={{ width: `${c.excited}%` }} />
                  <div className="bg-slate-400" style={{ width: `${c.neutral}%` }} />
                  <div className="bg-amber-500" style={{ width: `${c.bored}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Engagement by period</CardTitle>
          <CardDescription>Higher = more engaged. Spot slumps by time of day.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="grid min-w-[420px] grid-cols-[60px_repeat(4,1fr)] gap-1 text-xs">
            <div />
            {engagementByClass.map((c) => <div key={c.class} className="text-center text-muted-foreground">{c.class}</div>)}
            {hourlyEngagement.map((r) => (
              <div key={r.hour} className="contents">
                <div className="flex items-center text-muted-foreground">{r.hour}</div>
                {r.values.map((v, i) => (
                  <div key={i} className="rounded-md py-2 text-center text-white" style={{ background: `hsl(160 70% ${60 - (v - 40) * 0.6}%)`, opacity: 0.5 + v / 200 }}>
                    {v}%
                  </div>
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </ModuleGuard>
  )
}
