"use client"

import { useStore } from "@/components/providers/app-store"
import { MODULE_LABELS } from "@/lib/rbac"
import type { Module } from "@/lib/types"

export function ModuleGuard({ module, children }: { module: Module; children: React.ReactNode }) {
  const { can, activeRole } = useStore()
  if (can(module, "view")) return <>{children}</>
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 py-24 text-center">
      <h2 className="font-heading text-xl font-semibold">No access</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        The {activeRole.name} role can&apos;t view {MODULE_LABELS[module]}. Ask an admin to update the role in
        Roles &amp; access.
      </p>
    </div>
  )
}
