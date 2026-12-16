"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  Alert02Icon,
  Calendar03Icon,
  ChartLineData01Icon,
  DashboardSquare01Icon,
  School01Icon,
  SecurityCheckIcon,
  Settings02Icon,
  TeacherIcon,
  UserGroupIcon,
  Video01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"

import { useStore } from "@/components/providers/app-store"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import type { Module } from "@/lib/types"

type Item = { title: string; href: string; module: Module; icon: IconSvgElement }

const groups: { label: string; items: Item[] }[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", module: "dashboard", icon: DashboardSquare01Icon },
      { title: "Live monitoring", href: "/live", module: "live", icon: Video01Icon },
      { title: "Alerts", href: "/alerts", module: "alerts", icon: Alert02Icon },
      { title: "Insights", href: "/insights", module: "insights", icon: ChartLineData01Icon },
    ],
  },
  {
    label: "School",
    items: [
      { title: "Attendance", href: "/attendance", module: "attendance", icon: Calendar03Icon },
      { title: "Students", href: "/students", module: "students", icon: UserGroupIcon },
      { title: "Classes", href: "/classes", module: "classes", icon: School01Icon },
      { title: "Teachers", href: "/teachers", module: "teachers", icon: TeacherIcon },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Roles & access", href: "/roles", module: "roles", icon: SecurityCheckIcon },
      { title: "Settings", href: "/settings", module: "settings", icon: Settings02Icon },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { can, alerts } = useStore()
  const openAlerts = alerts.filter((a) => a.status === "open").length

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <HugeiconsIcon icon={ViewIcon} className="size-4" />
          </div>
          <span className="font-heading text-lg font-semibold group-data-[collapsible=icon]:hidden">
            Chronosense
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => {
          const items = group.items.filter((i) => can(i.module, "view"))
          if (!items.length) return null
          return (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={pathname.startsWith(item.href)}
                        tooltip={item.title}
                        render={<Link href={item.href} />}
                      >
                        <HugeiconsIcon icon={item.icon} />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                      {item.module === "alerts" && openAlerts > 0 && (
                        <SidebarMenuBadge>{openAlerts}</SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
      <SidebarFooter className="px-4 pb-4 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
        Wireframe build · mock data
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
