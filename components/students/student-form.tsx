"use client"

import * as React from "react"

import { useStore } from "@/components/providers/app-store"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export interface StudentDraft {
  name: string
  rollNo: string
  classId: string
  guardian: string
  phone: string
}

export const emptyDraft = (classId = ""): StudentDraft => ({ name: "", rollNo: "", classId, guardian: "", phone: "" })

export function StudentForm({
  value,
  onChange,
}: {
  value: StudentDraft
  onChange: (v: StudentDraft) => void
}) {
  const { classes } = useStore()
  const set = (k: keyof StudentDraft) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [k]: e.target.value })

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor="sf-name">Full name</Label>
        <Input id="sf-name" value={value.name} onChange={set("name")} placeholder="e.g. Aanya Verma" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="sf-roll">Roll number</Label>
        <Input id="sf-roll" value={value.rollNo} onChange={set("rollNo")} placeholder="e.g. 125" />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Class</Label>
        <Select value={value.classId} onValueChange={(v) => v && onChange({ ...value, classId: v })}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select class">{classes.find((c) => c.id === value.classId)?.name}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="sf-guardian">Guardian</Label>
        <Input id="sf-guardian" value={value.guardian} onChange={set("guardian")} />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="sf-phone">Guardian phone</Label>
        <Input id="sf-phone" value={value.phone} onChange={set("phone")} />
      </div>
    </div>
  )
}

export const draftValid = (d: StudentDraft) => d.name.trim() && d.rollNo.trim() && d.classId
