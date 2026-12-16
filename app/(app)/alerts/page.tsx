"use client"

import * as React from "react"
import { toast } from "sonner"

import { useStore } from "@/components/providers/app-store"
import { ALERT_TYPE_LABELS, AlertStatusBadge, SeverityBadge } from "@/components/shared/badges"
import { FaceThumb } from "@/components/shared/face-thumb"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cameras } from "@/lib/mock/data"
import type { AlertStatus } from "@/lib/types"

export default function AlertsPage() {
  const { alerts, students, classes, can, setAlertStatus } = useStore()
  const [status, setStatus] = React.useState<AlertStatus | "all">("all")
  const [openId, setOpenId] = React.useState<string | null>(null)
  const rows = alerts.filter((a) => status === "all" || a.status === status)
  const sel = alerts.find((a) => a.id === openId)
  const student = students.find((s) => s.id === sel?.studentId)
  const canAct = can("alerts", "edit")

  const act = (s: AlertStatus) => {
    if (!sel) return
    setAlertStatus(sel.id, s)
    toast.success(`Alert ${s}`)
    if (s === "resolved") setOpenId(null)
  }

  return (
    <ModuleGuard module="alerts">
      <PageHeader title="Alerts" description="Emergencies and behaviour events detected from camera streams." />
      <div className="flex gap-2">
        {(["all", "open", "acknowledged", "resolved"] as const).map((s) => (
          <Button key={s} size="sm" variant={status === s ? "default" : "outline"} className="capitalize" onClick={() => setStatus(s)}>
            {s}
          </Button>
        ))}
      </div>
      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Event</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="pl-4">
                  <p className="font-medium">{ALERT_TYPE_LABELS[a.type]}</p>
                  <p className="max-w-md truncate text-xs text-muted-foreground">{a.description}</p>
                </TableCell>
                <TableCell><SeverityBadge severity={a.severity} /></TableCell>
                <TableCell className="text-sm">{cameras.find((c) => c.id === a.cameraId)?.name}</TableCell>
                <TableCell className="text-sm">{a.time}</TableCell>
                <TableCell><AlertStatusBadge status={a.status} /></TableCell>
                <TableCell className="pr-4 text-right">
                  <Button variant="ghost" size="sm" onClick={() => setOpenId(a.id)}>Details</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Sheet open={!!sel} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent>
          {sel && (
            <>
              <SheetHeader>
                <SheetTitle>{ALERT_TYPE_LABELS[sel.type]}</SheetTitle>
                <SheetDescription>{sel.time} · {cameras.find((c) => c.id === sel.cameraId)?.name}</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4">
                <div className="flex items-center gap-2"><SeverityBadge severity={sel.severity} /><AlertStatusBadge status={sel.status} /></div>
                {student ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-muted p-3">
                    <FaceThumb hue={student.hue} src={student.photo} alt={student.name} className="size-20" />
                    <div className="text-sm">
                      <p className="font-medium">{student.name}</p>
                      <p className="text-muted-foreground">Identified at {sel.time}</p>
                    </div>
                  </div>
                ) : (
                  <FaceThumb hue={30} className="aspect-video w-full" />
                )}
                <p className="text-sm">{sel.description}</p>
                {student && (
                  <p className="text-sm text-muted-foreground">
                    Involved: <b className="text-foreground">{student.name}</b> ({classes.find((c) => c.id === student.classId)?.name})
                  </p>
                )}
              </div>
              {canAct && (
                <SheetFooter>
                  {sel.status === "open" && <Button variant="outline" onClick={() => act("acknowledged")}>Acknowledge</Button>}
                  {sel.status !== "resolved" && <Button onClick={() => act("resolved")}>Mark resolved</Button>}
                  {sel.severity === "critical" && sel.status !== "resolved" && (
                    <Button variant="destructive" onClick={() => toast.success("Escalated to principal & security")}>Escalate</Button>
                  )}
                </SheetFooter>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </ModuleGuard>
  )
}
