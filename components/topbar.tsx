"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Logout01Icon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"
import { useTheme } from "next-themes"

import { useStore } from "@/components/providers/app-store"
import { LinkButton } from "@/components/shared/link-button"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"

export function Topbar() {
  const { roles, activeRoleId, setActiveRole } = useStore()
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mx-1 h-5" />
      <span className="hidden text-sm text-muted-foreground sm:inline">Viewing as</span>
      <Select value={activeRoleId} onValueChange={(v) => v && setActiveRole(v)}>
        <SelectTrigger size="sm" className="w-40">
          <SelectValue>{roles.find((r) => r.id === activeRoleId)?.name}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {roles.map((r) => (
            <SelectItem key={r.id} value={r.id}>
              {r.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="ml-auto flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <HugeiconsIcon icon={Moon02Icon} className="dark:hidden" />
          <HugeiconsIcon icon={Sun03Icon} className="hidden dark:block" />
        </Button>
        <LinkButton href="/login" variant="ghost" size="icon" aria-label="Sign out">
          <HugeiconsIcon icon={Logout01Icon} />
        </LinkButton>
      </div>
    </header>
  )
}
