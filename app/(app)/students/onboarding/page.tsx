"use client"

import { useRouter } from "next/navigation"
import * as React from "react"
import { toast } from "sonner"

import { useStore } from "@/components/providers/app-store"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { FaceScan, type Capture } from "@/components/students/face-scan"
import { draftValid, emptyDraft, StudentForm } from "@/components/students/student-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SCAN_TARGETS } from "@/lib/face-pose"
import { cn } from "@/lib/utils"

const STEPS = ["Student details", "Face scan", "Review & confirm"]

export default function OnboardingPage() {
  const router = useRouter()
  const { addStudent, classes } = useStore()
  const [step, setStep] = React.useState(0)
  const [draft, setDraft] = React.useState(emptyDraft())
  const [captures, setCaptures] = React.useState<Record<string, Capture>>({})
  const complete = Object.keys(captures).length === SCAN_TARGETS.length

  function confirm() {
    const s = addStudent({ ...draft, enrolled: true, photos: SCAN_TARGETS.length, status: "active" })
    toast.success(`${s.name} onboarded with ${SCAN_TARGETS.length} face angles`)
    router.push(`/students/${s.id}`)
  }

  return (
    <ModuleGuard module="students">
      <PageHeader title="Onboard student" description="Add details, then capture 5 face angles for recognition." />
      <ol className="flex flex-wrap gap-2 text-sm">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={cn(
              "flex items-center gap-2 rounded-full border px-3 py-1",
              i === step ? "border-primary bg-primary text-primary-foreground" : i < step ? "bg-muted" : "text-muted-foreground",
            )}
          >
            <span className="font-medium">{i + 1}</span> {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Student details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <StudentForm value={draft} onChange={setDraft} />
            <div className="flex justify-end">
              <Button disabled={!draftValid(draft)} onClick={() => setStep(1)}>
                Continue to face scan
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Face scan</CardTitle>
            <CardDescription>
              Capture is done on-device. Auto-capture fires when your pose matches; use Manual to take each shot yourself.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <FaceScan onChange={setCaptures} />
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button disabled={!complete} onClick={() => setStep(2)}>
                Review
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Review &amp; confirm</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Name</dt><dd className="font-medium">{draft.name}</dd></div>
              <div><dt className="text-muted-foreground">Roll number</dt><dd className="font-medium">{draft.rollNo}</dd></div>
              <div><dt className="text-muted-foreground">Class</dt><dd className="font-medium">{classes.find((c) => c.id === draft.classId)?.name}</dd></div>
              <div><dt className="text-muted-foreground">Guardian</dt><dd className="font-medium">{draft.guardian || "—"} {draft.phone}</dd></div>
            </dl>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {SCAN_TARGETS.map((t) => (
                <div key={t.id} className="flex flex-col gap-1">
                  <div className="aspect-square overflow-hidden rounded-xl bg-muted">
                    {captures[t.id] && captures[t.id] !== "mock" && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={captures[t.id]} alt={t.label} className="size-full -scale-x-100 object-cover" />
                    )}
                  </div>
                  <span className="text-center text-[11px] text-muted-foreground">{t.label}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={confirm}>Confirm &amp; enrol</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </ModuleGuard>
  )
}
