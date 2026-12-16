"use client"

import * as React from "react"
import { toast } from "sonner"

import { useStore } from "@/components/providers/app-store"
import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ACTION_LABELS, emptyPermissions, MODULE_LABELS } from "@/lib/rbac"
import { cn } from "@/lib/utils"
import { ACTIONS, MODULES, type Action, type Module } from "@/lib/types"

export default function RolesPage() {
  const { roles, teachers, can, saveRole, deleteRole } = useStore()
  const [selId, setSelId] = React.useState("admin")
  const [creating, setCreating] = React.useState(false)
  const [name, setName] = React.useState("")
  const [cloneFrom, setCloneFrom] = React.useState<string>("")
  const role = roles.find((r) => r.id === selId) ?? roles[0]
  const editable = can("roles", "edit") && role.id !== "admin"

  function toggle(m: Module, a: Action) {
    const cur = role.permissions[m]
    let next = cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]
    if (a === "view" && cur.includes("view")) next = [] // removing view removes everything
    if (a !== "view" && !next.includes("view")) next = ["view", ...next]
    saveRole({ ...role, permissions: { ...role.permissions, [m]: next } })
  }

  function create() {
    const base = roles.find((r) => r.id === cloneFrom)
    const id = name.trim().toLowerCase().replace(/\s+/g, "-") + "-" + Date.now().toString(36)
    saveRole({
      id,
      name: name.trim(),
      description: base ? `Copy of ${base.name}` : "Custom role",
      system: false,
      permissions: base ? structuredClone(base.permissions) : emptyPermissions(),
    })
    setSelId(id)
    setCreating(false)
    setName("")
    toast.success("Role created")
  }

  return (
    <ModuleGuard module="roles">
      <PageHeader
        title="Roles & access"
        description="Create any role and choose exactly what it can do in each module."
        actions={can("roles", "create") && <Button onClick={() => setCreating(true)}>Create role</Button>}
      />
      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="flex flex-col gap-2">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelId(r.id)}
              className={cn("rounded-2xl border p-3 text-left transition-colors hover:bg-muted", r.id === role.id && "border-primary bg-muted")}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{r.name}</span>
                {r.system && <Badge variant="secondary">System</Badge>}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.description}</p>
              <p className="mt-1 text-xs text-muted-foreground">{teachers.filter((t) => t.roleId === r.id).length} staff assigned</p>
            </button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle>{role.name} permissions</CardTitle>
                <CardDescription>
                  {role.id === "admin" ? "Admin always has full access and can't be edited." : role.description}
                </CardDescription>
              </div>
              {!role.system && can("roles", "delete") && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive"
                  onClick={() => {
                    deleteRole(role.id)
                    setSelId("admin")
                    toast.success("Role deleted")
                  }}
                >
                  Delete role
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  {ACTIONS.map((a) => (
                    <TableHead key={a} className="text-center">{ACTION_LABELS[a]}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {MODULES.map((m) => (
                  <TableRow key={m}>
                    <TableCell className="font-medium">{MODULE_LABELS[m]}</TableCell>
                    {ACTIONS.map((a) => (
                      <TableCell key={a} className="text-center">
                        <Checkbox
                          checked={role.permissions[m].includes(a)}
                          disabled={!editable}
                          onCheckedChange={() => toggle(m, a)}
                          aria-label={`${role.name} ${ACTION_LABELS[a]} ${MODULE_LABELS[m]}`}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="mt-3 text-xs text-muted-foreground">
              Tip: use the &quot;Viewing as&quot; switcher in the top bar to see the app as this role.
            </p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create role</DialogTitle></DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="rn">Role name</Label>
              <Input id="rn" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vice principal" />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Start from</Label>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant={cloneFrom === "" ? "default" : "outline"} onClick={() => setCloneFrom("")}>Blank</Button>
                {roles.map((r) => (
                  <Button key={r.id} size="sm" variant={cloneFrom === r.id ? "default" : "outline"} onClick={() => setCloneFrom(r.id)}>
                    {r.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreating(false)}>Cancel</Button>
            <Button disabled={!name.trim()} onClick={create}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ModuleGuard>
  )
}
