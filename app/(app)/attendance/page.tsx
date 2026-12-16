"use client"

import * as React from "react"
import { toast } from "sonner"

import { useStore } from "@/components/providers/app-store"
import { PredictionStatusBadge, ScoreBar } from "@/components/shared/badges"
import { FaceThumb } from "@/components/shared/face-thumb"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cameras } from "@/lib/mock/data"
import type { PredictionStatus } from "@/lib/types"

type Filter = "all" | PredictionStatus | "low"

export default function AttendancePage() {
  const { students, classes, predictions, can, verifyPrediction, correctPrediction } = useStore()
  const [classId, setClassId] = React.useState("all")
  const [filter, setFilter] = React.useState<Filter>("all")
  const [wrongId, setWrongId] = React.useState<string | null>(null)

  const present = new Set(predictions.map((p) => p.correctedStudentId ?? p.studentId))
  const register = students.filter((s) => classId === "all" || s.classId === classId)
  const rows = predictions.filter(
    (p) =>
      (classId === "all" || p.classId === classId) &&
      (filter === "all" || (filter === "low" ? p.score < 0.7 && p.status === "auto" : p.status === filter)),
  )
  const corrected = predictions.filter((p) => p.status === "corrected").length
  const pending = predictions.filter((p) => p.status === "auto").length
  const wrong = predictions.find((p) => p.id === wrongId)
  const nameOf = (id?: string) => students.find((s) => s.id === id)?.name ?? "—"
  const canReview = can("attendance", "edit")

  return (
    <ModuleGuard module="attendance">
      <PageHeader
        title="Attendance"
        description="AI-marked attendance with teacher review. Corrections are sent back as training feedback."
        actions={
          <Select value={classId} onValueChange={(v) => v && setClassId(v)}>
            <SelectTrigger className="w-36">
              <SelectValue>{classId === "all" ? "All classes" : classes.find((c) => c.id === classId)?.name}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All classes</SelectItem>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardHeader><CardDescription>Awaiting review</CardDescription><CardTitle className="font-heading text-3xl">{pending}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Corrections sent as feedback</CardDescription><CardTitle className="font-heading text-3xl">{corrected}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Marked present</CardDescription><CardTitle className="font-heading text-3xl">{register.filter((s) => present.has(s.id)).length}/{register.length}</CardTitle></CardHeader></Card>
      </div>

      <Tabs defaultValue="review">
        <TabsList>
          <TabsTrigger value="review">AI review &amp; feedback</TabsTrigger>
          <TabsTrigger value="register">Daily register</TabsTrigger>
        </TabsList>

        <TabsContent value="review" className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {([["all", "All"], ["auto", "Unverified"], ["low", "Low confidence"], ["verified", "Verified"], ["corrected", "Corrected"]] as [Filter, string][]).map(([k, label]) => (
              <Button key={k} size="sm" variant={filter === k ? "default" : "outline"} onClick={() => setFilter(k)}>
                {label}
              </Button>
            ))}
          </div>
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Captured</TableHead>
                  <TableHead>AI predicted</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Camera · time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right">Teacher action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((p) => {
                  const cam = cameras.find((c) => c.id === p.cameraId)
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="pl-4"><FaceThumb hue={p.hue} src={p.photo} className="size-14" /></TableCell>
                      <TableCell>
                        <p className={p.status === "corrected" ? "text-muted-foreground line-through" : "font-medium"}>
                          {nameOf(p.studentId)}
                        </p>
                        {p.correctedStudentId && (
                          <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">→ {nameOf(p.correctedStudentId)}</p>
                        )}
                        <p className="text-xs text-muted-foreground">{classes.find((c) => c.id === p.classId)?.name}</p>
                      </TableCell>
                      <TableCell><ScoreBar score={p.score} /></TableCell>
                      <TableCell className="text-sm">
                        {cam?.name}
                        <p className="text-xs text-muted-foreground">{p.time}</p>
                      </TableCell>
                      <TableCell><PredictionStatusBadge status={p.status} /></TableCell>
                      <TableCell className="pr-4 text-right">
                        {canReview && p.status === "auto" ? (
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="outline" onClick={() => { verifyPrediction(p.id); toast.success("Marked correct") }}>
                              Correct
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setWrongId(p.id)}>Wrong</Button>
                          </div>
                        ) : canReview && p.status === "verified" ? (
                          <Button size="sm" variant="ghost" onClick={() => setWrongId(p.id)}>Mark wrong</Button>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  )
                })}
                {!rows.length && (
                  <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Nothing to review here.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="register" className="mt-4">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4">Method</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {register.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="pl-4 font-medium">{s.name}</TableCell>
                    <TableCell>{classes.find((c) => c.id === s.classId)?.name}</TableCell>
                    <TableCell>
                      <Badge variant={present.has(s.id) ? "default" : "secondary"}>{present.has(s.id) ? "Present" : "Absent"}</Badge>
                    </TableCell>
                    <TableCell className="pr-4 text-muted-foreground">{present.has(s.id) ? "AI camera" : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!wrong} onOpenChange={(o) => !o && setWrongId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Who is this student?</DialogTitle>
            <DialogDescription>
              AI said <b>{nameOf(wrong?.studentId)}</b> ({wrong ? Math.round(wrong.score * 100) : 0}%). Pick the correct
              student — this is sent back to improve recognition.
            </DialogDescription>
          </DialogHeader>
          {wrong && (
            <div className="flex gap-4">
              <FaceThumb hue={wrong.hue} src={wrong.photo} className="size-24 shrink-0" />
              <Command className="border">
                <CommandInput placeholder="Search student…" />
                <CommandList>
                  <CommandEmpty>No student found.</CommandEmpty>
                  <CommandGroup>
                    {students
                      .filter((s) => s.id !== wrong.studentId)
                      .map((s) => (
                        <CommandItem
                          key={s.id}
                          value={`${s.name} ${s.rollNo}`}
                          onSelect={() => {
                            correctPrediction(wrong.id, s.id)
                            toast.success(`Feedback sent: ${nameOf(wrong.studentId)} → ${s.name}`)
                            setWrongId(null)
                          }}
                        >
                          {s.name}
                          <span className="ml-auto text-xs text-muted-foreground">
                            {classes.find((c) => c.id === s.classId)?.name} · {s.rollNo}
                          </span>
                        </CommandItem>
                      ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ModuleGuard>
  )
}
