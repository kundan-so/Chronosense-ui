"use client"

import * as React from "react"
import { toast } from "sonner"

import { Can, useStore } from "@/components/providers/app-store"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cameras } from "@/lib/mock/data"
import type { ClassRoom } from "@/lib/types"

const blank: ClassRoom = { id: "", name: "", grade: "", section: "", room: "", teacherId: "", cameraId: "", strength: 0 }

export default function ClassesPage() {
  const { classes, teachers, students, can, saveClass, removeClass } = useStore()
  const [editing, setEditing] = React.useState<ClassRoom | null>(null)

  function save() {
    if (!editing) return
    const name = `${editing.grade}-${editing.section}`
    saveClass({ ...editing, id: editing.id || `c${Date.now()}`, name })
    toast.success(`Class ${name} saved`)
    setEditing(null)
  }

  const set = (k: keyof ClassRoom) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setEditing((c) => c && { ...c, [k]: e.target.value })

  return (
    <ModuleGuard module="classes">
      <PageHeader
        title="Classes"
        description="Master list of classes, class teachers and assigned cameras."
        actions={
          <Can module="classes" action="create">
            <Button onClick={() => setEditing(blank)}>Add class</Button>
          </Can>
        }
      />
      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Class</TableHead>
              <TableHead>Room</TableHead>
              <TableHead>Class teacher</TableHead>
              <TableHead>Camera</TableHead>
              <TableHead>Students</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classes.map((c) => {
              const cam = cameras.find((x) => x.id === c.cameraId)
              return (
                <TableRow key={c.id}>
                  <TableCell className="pl-4 font-medium">{c.name}</TableCell>
                  <TableCell>{c.room}</TableCell>
                  <TableCell>{teachers.find((t) => t.id === c.teacherId)?.name ?? "—"}</TableCell>
                  <TableCell>
                    {cam ? <Badge variant={cam.status === "online" ? "outline" : "destructive"}>{cam.name}</Badge> : "—"}
                  </TableCell>
                  <TableCell>{students.filter((s) => s.classId === c.id).length}</TableCell>
                  <TableCell className="pr-4 text-right">
                    {can("classes", "edit") && (
                      <Button variant="ghost" size="sm" onClick={() => setEditing(c)}>
                        Edit
                      </Button>
                    )}
                    {can("classes", "delete") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                          removeClass(c.id)
                          toast.success(`Class ${c.name} deleted`)
                        }}
                      >
                        Delete
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit class" : "Add class"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label>Grade</Label>
                <Input value={editing.grade} onChange={set("grade")} placeholder="8" />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Section</Label>
                <Input value={editing.section} onChange={set("section")} placeholder="A" />
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label>Room</Label>
                <Input value={editing.room} onChange={set("room")} placeholder="Room 101" />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Class teacher</Label>
                <Select value={editing.teacherId} onValueChange={(v) => v && setEditing({ ...editing, teacherId: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select">{teachers.find((t) => t.id === editing.teacherId)?.name}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Camera</Label>
                <Select value={editing.cameraId} onValueChange={(v) => v && setEditing({ ...editing, cameraId: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select">{cameras.find((c) => c.id === editing.cameraId)?.name}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {cameras.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button disabled={!editing?.grade || !editing?.section} onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ModuleGuard>
  )
}
