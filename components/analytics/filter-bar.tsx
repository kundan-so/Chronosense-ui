"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon, FilterResetIcon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"

import { Can, useStore } from "@/components/providers/app-store"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DEFAULT_FILTERS, type Filters, type Range, type Session } from "@/lib/mock/analytics"
import { cn } from "@/lib/utils"

const RANGES: Range[] = [7, 14, 30]
const SESSIONS: { v: Session; label: string }[] = [
  { v: "all", label: "Full day" },
  { v: "morning", label: "Morning (8–12)" },
  { v: "afternoon", label: "Afternoon (12–4)" },
]

export function FilterBar({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const { classes, teachers } = useStore()
  const teacherOptions = teachers.filter((t) => classes.some((c) => c.teacherId === t.id))
  const classOptions = value.teacherId === "all" ? classes : classes.filter((c) => c.teacherId === value.teacherId)
  const dirty = JSON.stringify(value) !== JSON.stringify(DEFAULT_FILTERS)
  return (
    <div className="sticky top-14 z-10 -mx-4 flex flex-wrap items-center gap-2 border-b bg-background/90 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
      <div className="flex rounded-full bg-muted p-0.5 text-sm" role="group" aria-label="Date range">
        {RANGES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onChange({ ...value, range: r })}
            className={cn(
              "rounded-full px-3 py-1 transition-colors",
              value.range === r ? "bg-background font-medium shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Last {r} days
          </button>
        ))}
      </div>
      <Select value={value.teacherId} onValueChange={(v) => v && onChange({ ...value, teacherId: v, classId: "all" })}>
        <SelectTrigger size="sm" className="w-44">
          <SelectValue>{value.teacherId === "all" ? "All teachers" : teachers.find((t) => t.id === value.teacherId)?.name}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All teachers</SelectItem>
          {teacherOptions.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              {t.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.classId} onValueChange={(v) => v && onChange({ ...value, classId: v })}>
        <SelectTrigger size="sm" className="w-36">
          <SelectValue>{value.classId === "all" ? "All classes" : `Class ${classes.find((c) => c.id === value.classId)?.name}`}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All classes</SelectItem>
          {classOptions.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              Class {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={value.session} onValueChange={(v) => v && onChange({ ...value, session: v as Session })}>
        <SelectTrigger size="sm" className="w-44">
          <SelectValue>{SESSIONS.find((s) => s.v === value.session)?.label}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {SESSIONS.map((s) => (
            <SelectItem key={s.v} value={s.v}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {dirty && (
        <Button variant="ghost" size="sm" onClick={() => onChange(DEFAULT_FILTERS)}>
          <HugeiconsIcon icon={FilterResetIcon} data-icon="inline-start" />
          Reset
        </Button>
      )}
      <Can module="insights" action="export">
        <Button variant="outline" size="sm" className="ml-auto" onClick={() => toast.success("Report exported (mock)")}>
          <HugeiconsIcon icon={Download01Icon} data-icon="inline-start" />
          Export
        </Button>
      </Can>
    </div>
  )
}
