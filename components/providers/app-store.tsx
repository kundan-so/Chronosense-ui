"use client"

import * as React from "react"

import * as seed from "@/lib/mock/data"
import type {
  Action,
  AlertItem,
  AlertStatus,
  ClassRoom,
  Module,
  Permissions,
  Prediction,
  Role,
  Student,
  Teacher,
} from "@/lib/types"

interface Store {
  roles: Role[]
  students: Student[]
  teachers: Teacher[]
  classes: ClassRoom[]
  predictions: Prediction[]
  alerts: AlertItem[]
  activeRoleId: string
  activeRole: Role
  setActiveRole: (id: string) => void
  can: (module: Module, action?: Action) => boolean
  saveRole: (role: Role) => void
  deleteRole: (id: string) => void
  addStudent: (s: Omit<Student, "id" | "hue">) => Student
  saveStudent: (s: Student) => void
  removeStudent: (id: string) => void
  saveClass: (c: ClassRoom) => void
  removeClass: (id: string) => void
  saveTeacher: (t: Teacher) => void
  removeTeacher: (id: string) => void
  verifyPrediction: (id: string) => void
  correctPrediction: (id: string, studentId: string) => void
  setAlertStatus: (id: string, status: AlertStatus) => void
}

const Ctx = React.createContext<Store | null>(null)
const KEY = "chronosense.role"

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [roles, setRoles] = React.useState(seed.roles)
  const [students, setStudents] = React.useState(seed.students)
  const [teachers, setTeachers] = React.useState(seed.teachers)
  const [classes, setClasses] = React.useState(seed.classes)
  const [predictions, setPredictions] = React.useState(seed.predictions)
  const [alerts, setAlerts] = React.useState(seed.alerts)
  const [activeRoleId, setActiveRoleId] = React.useState("admin")

  React.useEffect(() => {
    const saved = localStorage.getItem(KEY)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted role after mount
    if (saved) setActiveRoleId(saved)
  }, [])

  const value = React.useMemo<Store>(() => {
    const activeRole = roles.find((r) => r.id === activeRoleId) ?? roles[0]
    return {
      roles, students, teachers, classes, predictions, alerts, activeRoleId, activeRole,
      setActiveRole: (id) => {
        setActiveRoleId(id)
        localStorage.setItem(KEY, id)
      },
      can: (module, action = "view") => activeRole.permissions[module]?.includes(action) ?? false,
      saveRole: (role) => setRoles((l) => upsert(l, role)),
      deleteRole: (id) => setRoles((l) => l.filter((r) => r.id !== id)),
      addStudent: (s) => {
        const student: Student = { ...s, id: `s${Date.now()}`, hue: Math.floor(Math.random() * 360) }
        setStudents((l) => [...l, student])
        return student
      },
      saveStudent: (s) => setStudents((l) => upsert(l, s)),
      removeStudent: (id) => setStudents((l) => l.filter((s) => s.id !== id)),
      saveClass: (c) => setClasses((l) => upsert(l, c)),
      removeClass: (id) => setClasses((l) => l.filter((c) => c.id !== id)),
      saveTeacher: (t) => setTeachers((l) => upsert(l, t)),
      removeTeacher: (id) => setTeachers((l) => l.filter((t) => t.id !== id)),
      verifyPrediction: (id) =>
        setPredictions((l) => l.map((p) => (p.id === id ? { ...p, status: "verified" } : p))),
      correctPrediction: (id, studentId) =>
        setPredictions((l) =>
          l.map((p) => (p.id === id ? { ...p, status: "corrected", correctedStudentId: studentId } : p)),
        ),
      setAlertStatus: (id, status) =>
        setAlerts((l) => l.map((a) => (a.id === id ? { ...a, status } : a))),
    }
  }, [roles, students, teachers, classes, predictions, alerts, activeRoleId])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error("useStore must be used inside AppStoreProvider")
  return ctx
}

export function Can({
  module,
  action = "view",
  children,
  fallback = null,
}: {
  module: Module
  action?: Action
  children: React.ReactNode
  fallback?: React.ReactNode
}) {
  const { can } = useStore()
  return <>{can(module, action) ? children : fallback}</>
}

export type { Permissions }
