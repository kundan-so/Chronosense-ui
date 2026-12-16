export const MODULES = [
  "dashboard",
  "students",
  "classes",
  "teachers",
  "attendance",
  "live",
  "alerts",
  "insights",
  "roles",
  "settings",
] as const
export type Module = (typeof MODULES)[number]

export const ACTIONS = ["view", "create", "edit", "delete", "export", "approve"] as const
export type Action = (typeof ACTIONS)[number]

export type Permissions = Record<Module, Action[]>

export interface Role {
  id: string
  name: string
  description: string
  system: boolean
  permissions: Permissions
}

export interface AppUser {
  id: string
  name: string
  email: string
  roleId: string
}

export interface Student {
  id: string
  rollNo: string
  name: string
  classId: string
  guardian: string
  phone: string
  enrolled: boolean
  photos: number
  status: "active" | "inactive"
  hue: number
  photo?: string
}

export interface ClassRoom {
  id: string
  name: string
  grade: string
  section: string
  room: string
  teacherId: string
  cameraId: string
  strength: number
}

export interface Teacher {
  id: string
  name: string
  email: string
  phone: string
  subject: string
  classIds: string[]
  roleId: string
  hue: number
  photo?: string
}

export interface Camera {
  id: string
  name: string
  classId: string
  status: "online" | "offline"
}

export type PredictionStatus = "auto" | "verified" | "corrected"

export interface Prediction {
  id: string
  studentId: string
  correctedStudentId?: string
  score: number
  classId: string
  cameraId: string
  time: string
  status: PredictionStatus
  hue: number
  photo?: string
}

export type AlertType = "fall" | "fight" | "distress" | "unknown-person" | "fidgeting"
export type Severity = "critical" | "high" | "medium" | "low"
export type AlertStatus = "open" | "acknowledged" | "resolved"

export interface AlertItem {
  id: string
  type: AlertType
  severity: Severity
  classId: string
  cameraId: string
  time: string
  description: string
  status: AlertStatus
  studentId?: string
}

export type Engagement = "excited" | "neutral" | "bored"
