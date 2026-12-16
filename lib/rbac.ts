import { ACTIONS, MODULES, type Action, type Module, type Permissions } from "@/lib/types"

export const MODULE_LABELS: Record<Module, string> = {
  dashboard: "Dashboard",
  students: "Students",
  classes: "Classes",
  teachers: "Teachers",
  attendance: "Attendance",
  live: "Live monitoring",
  alerts: "Alerts",
  insights: "Insights",
  roles: "Roles & access",
  settings: "Settings",
}

export const ACTION_LABELS: Record<Action, string> = {
  view: "View",
  create: "Create",
  edit: "Edit",
  delete: "Delete",
  export: "Export",
  approve: "Approve",
}

export function emptyPermissions(): Permissions {
  return Object.fromEntries(MODULES.map((m) => [m, []])) as unknown as Permissions
}

export function fullPermissions(): Permissions {
  return Object.fromEntries(MODULES.map((m) => [m, [...ACTIONS]])) as unknown as Permissions
}

export function buildPermissions(partial: Partial<Record<Module, Action[]>>): Permissions {
  return { ...emptyPermissions(), ...partial } as Permissions
}
