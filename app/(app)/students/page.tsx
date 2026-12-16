"use client"

import Link from "next/link"
import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"

import { Can, useStore } from "@/components/providers/app-store"
import { ModuleGuard } from "@/components/shared/guard"
import { LinkButton } from "@/components/shared/link-button"
import { PageHeader } from "@/components/shared/page-header"
import { FaceThumb } from "@/components/shared/face-thumb"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function StudentsPage() {
  const { students, classes, can, removeStudent } = useStore()
  const [q, setQ] = React.useState("")
  const [cls, setCls] = React.useState("all")

  const rows = students.filter(
    (s) =>
      (cls === "all" || s.classId === cls) &&
      (s.name.toLowerCase().includes(q.toLowerCase()) || s.rollNo.includes(q)),
  )

  return (
    <ModuleGuard module="students">
      <PageHeader
        title="Students"
        description={`${students.length} students · ${students.filter((s) => !s.enrolled).length} awaiting face enrolment`}
        actions={
          <Can module="students" action="create">
            <LinkButton href="/students/onboarding">
              <HugeiconsIcon icon={Add01Icon} data-icon="inline-start" />
              Onboard student
            </LinkButton>
          </Can>
        }
      />
      <div className="flex flex-wrap gap-2">
        <div className="relative w-full max-w-xs">
          <HugeiconsIcon icon={Search01Icon} className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name or roll no." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={cls} onValueChange={(v) => v && setCls(v)}>
          <SelectTrigger className="w-36">
            <SelectValue>{cls === "all" ? "All classes" : classes.find((c) => c.id === cls)?.name}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All classes</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Student</TableHead>
              <TableHead>Roll</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Guardian</TableHead>
              <TableHead>Face enrolment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="pl-4">
                  <Link href={`/students/${s.id}`} className="flex items-center gap-3 font-medium hover:underline">
                    <FaceThumb hue={s.hue} src={s.photo} alt={s.name} className="size-8 rounded-full" />
                    {s.name}
                  </Link>
                </TableCell>
                <TableCell>{s.rollNo}</TableCell>
                <TableCell>{classes.find((c) => c.id === s.classId)?.name}</TableCell>
                <TableCell className="text-muted-foreground">{s.guardian}</TableCell>
                <TableCell>
                  {s.enrolled ? <Badge>{s.photos}/5 angles</Badge> : <Badge variant="secondary">Pending</Badge>}
                </TableCell>
                <TableCell>
                  <Badge variant={s.status === "active" ? "outline" : "secondary"} className="capitalize">
                    {s.status}
                  </Badge>
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <div className="flex justify-end gap-1">
                    <LinkButton href={`/students/${s.id}`} variant="ghost" size="sm">
                      View
                    </LinkButton>
                    {can("students", "delete") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                          removeStudent(s.id)
                          toast.success(`${s.name} removed`)
                        }}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!rows.length && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No students match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </ModuleGuard>
  )
}
