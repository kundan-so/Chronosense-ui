"use client"

import { useParams } from "next/navigation"
import * as React from "react"

import { useStore } from "@/components/providers/app-store"
import { PredictionStatusBadge } from "@/components/shared/badges"
import { FaceThumb } from "@/components/shared/face-thumb"
import { ModuleGuard } from "@/components/shared/guard"
import { LinkButton } from "@/components/shared/link-button"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const ANGLES = ["Front", "Left", "Right", "Up", "Down"]
const timeline = [
  { t: "09:10", e: "Engaged", d: "Excited during group discussion" },
  { t: "08:55", e: "Fidgeting", d: "Repeated movement for 6 min" },
  { t: "08:41", e: "Present", d: "Marked present by AI (97%)" },
  { t: "Yesterday", e: "Bored", d: "Low engagement in last period" },
]

export default function StudentProfile() {
  const { id } = useParams<{ id: string }>()
  const { students, classes, predictions } = useStore()
  const student = students.find((s) => s.id === id)

  if (!student)
    return (
      <div className="py-24 text-center text-muted-foreground">
        Student not found. <LinkButton href="/students" variant="link">Back to students</LinkButton>
      </div>
    )

  const mine = predictions.filter((p) => (p.correctedStudentId ?? p.studentId) === student.id)

  return (
    <ModuleGuard module="students">
      <PageHeader
        title={student.name}
        description={`Roll ${student.rollNo} · Class ${classes.find((c) => c.id === student.classId)?.name} · Guardian ${student.guardian}`}
        actions={
          <LinkButton href="/students" variant="outline">
            Back
          </LinkButton>
        }
      />
      <Tabs defaultValue="enrolment">
        <TabsList>
          <TabsTrigger value="enrolment">Face enrolment</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="behaviour">Behaviour &amp; emotion</TabsTrigger>
        </TabsList>
        <TabsContent value="enrolment" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Enrolled face angles</CardTitle>
              <CardDescription>
                {student.enrolled ? "All 5 angles captured." : "Not yet enrolled — complete the face scan."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {student.enrolled ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                  {ANGLES.map((a) => (
                    <div key={a} className="flex flex-col gap-1.5">
                      <FaceThumb hue={student.hue} src={student.photo} alt={`${student.name} ${a}`} />
                      <span className="text-center text-xs text-muted-foreground">{a}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <LinkButton href="/students/onboarding">Start face scan</LinkButton>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="attendance" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent AI detections</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col divide-y">
              {mine.length ? (
                mine.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <FaceThumb hue={p.hue} src={p.photo} className="size-10" />
                      <div>
                        <p className="text-sm font-medium">Detected at {p.time}</p>
                        <p className="text-xs text-muted-foreground">Score {Math.round(p.score * 100)}%</p>
                      </div>
                    </div>
                    <PredictionStatusBadge status={p.status} />
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No detections yet today.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="behaviour" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {timeline.map((x) => (
                <div key={x.t + x.e} className="flex items-start gap-3">
                  <span className="w-20 shrink-0 text-xs text-muted-foreground">{x.t}</span>
                  <Badge variant="secondary">{x.e}</Badge>
                  <span className="text-sm">{x.d}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </ModuleGuard>
  )
}
