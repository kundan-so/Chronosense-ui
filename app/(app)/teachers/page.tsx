"use client"

import * as React from "react"
import { toast } from "sonner"

import { Can, useStore } from "@/components/providers/app-store"
import { FaceThumb } from "@/components/shared/face-thumb"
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
import type { Teacher } from "@/lib/types"

const blank: Teacher = { id: "", name: "", email: "", phone: "", subject: "", classIds: [], roleId: "teacher", hue: 200 }

export default function TeachersPage() {
  const { teachers, classes, roles, can, saveTeacher, removeTeacher } = useStore()
  const [editing, setEditing] = React.useState<Teacher | null>(null)

  const set = (k: keyof Teacher) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setEditing((t) => t && { ...t, [k]: e.target.value })

  return (
    <ModuleGuard module="teachers">
      <PageHeader
        title="Teachers"
        description="Staff master with role assignment and class mapping."
        actions={
          <Can module="teachers" action="create">
            <Button onClick={() => setEditing({ ...blank, hue: Math.floor(Math.random() * 360) })}>Add teacher</Button>
          </Can>
        }
      />
      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Teacher</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Classes</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teachers.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <FaceThumb hue={t.hue} src={t.photo} alt={t.name} className="size-8 rounded-full" />
                    <div>
                      <p className="font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{t.subject}</TableCell>
                <TableCell>
                  {classes.filter((c) => c.teacherId === t.id).map((c) => c.name).join(", ") || "—"}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{roles.find((r) => r.id === t.roleId)?.name}</Badge>
                </TableCell>
                <TableCell className="pr-4 text-right">
                  {can("teachers", "edit") && (
                    <Button variant="ghost" size="sm" onClick={() => setEditing(t)}>Edit</Button>
                  )}
                  {can("teachers", "delete") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => {
                        removeTeacher(t.id)
                        toast.success(`${t.name} removed`)
                      }}
                    >
                      Delete
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit teacher" : "Add teacher"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2"><Label>Name</Label><Input value={editing.name} onChange={set("name")} /></div>
              <div className="flex flex-col gap-2"><Label>Subject</Label><Input value={editing.subject} onChange={set("subject")} /></div>
              <div className="flex flex-col gap-2"><Label>Email</Label><Input value={editing.email} onChange={set("email")} /></div>
              <div className="flex flex-col gap-2"><Label>Phone</Label><Input value={editing.phone} onChange={set("phone")} /></div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label>Role</Label>
                <Select value={editing.roleId} onValueChange={(v) => v && setEditing({ ...editing, roleId: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{roles.find((r) => r.id === editing.roleId)?.name}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button
              disabled={!editing?.name}
              onClick={() => {
                if (!editing) return
                saveTeacher({ ...editing, id: editing.id || `t${Date.now()}` })
                toast.success("Teacher saved")
                setEditing(null)
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ModuleGuard>
  )
}
