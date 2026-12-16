"use client"

import { useStore } from "@/components/providers/app-store"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cameras } from "@/lib/mock/data"

const boxes = [
  { x: 12, y: 30, w: 14, h: 32, label: "Aanya · 97%", tone: "emerald" },
  { x: 38, y: 36, w: 13, h: 30, label: "Vihaan · 91%", tone: "emerald" },
  { x: 62, y: 28, w: 14, h: 34, label: "Unverified · 58%", tone: "amber" },
]

export default function LivePage() {
  const { classes, alerts } = useStore()
  return (
    <ModuleGuard module="live">
      <PageHeader title="Live monitoring" description="Camera wall with AI overlays (mock feed)." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cameras.map((cam, i) => {
          const cls = classes.find((c) => c.id === cam.classId)
          const camAlerts = alerts.filter((a) => a.cameraId === cam.id && a.status === "open")
          return (
            <Card key={cam.id} className="overflow-hidden p-0">
              <div
                className="relative aspect-video"
                style={{ background: `linear-gradient(135deg, hsl(${200 + i * 25} 15% 22%), hsl(${210 + i * 25} 15% 12%))` }}
              >
                {cam.status === "online" ? (
                  <>
                    {cam.classId &&
                      boxes.map((b) => (
                        <div
                          key={b.label}
                          className={`absolute border-2 ${b.tone === "emerald" ? "border-emerald-400" : "border-amber-400"}`}
                          style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
                        >
                          <span className={`absolute -top-5 left-0 rounded px-1 text-[10px] text-black ${b.tone === "emerald" ? "bg-emerald-400" : "bg-amber-400"}`}>
                            {b.label}
                          </span>
                        </div>
                      ))}
                    <Badge className="absolute top-2 left-2 bg-red-600 text-white">● LIVE</Badge>
                  </>
                ) : (
                  <div className="flex size-full items-center justify-center text-sm text-white/70">Camera offline</div>
                )}
                {camAlerts.length > 0 && <Badge variant="destructive" className="absolute top-2 right-2">{camAlerts.length} alert</Badge>}
              </div>
              <CardContent className="flex flex-col gap-2 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{cam.name}</p>
                  <span className="text-xs text-muted-foreground">{cls ? `Class ${cls.name}` : "Common area"}</span>
                </div>
                {cls && cam.status === "online" && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    Engagement <Progress value={55 + i * 8} className="h-1.5 flex-1" /> {55 + i * 8}%
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </ModuleGuard>
  )
}
