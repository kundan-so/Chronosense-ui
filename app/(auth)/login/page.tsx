"use client"

import { useRouter } from "next/navigation"
import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons"

import { useStore } from "@/components/providers/app-store"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const stats = [
  ["96%", "attendance accuracy"],
  ["<3s", "emergency detection"],
  ["24/7", "classroom coverage"],
]

function Showcase() {
  const boxes = [
    { l: "14%", t: "34%", w: "17%", h: "40%", c: "#00b894", n: "Aanya · 97%" },
    { l: "40%", t: "28%", w: "17%", h: "44%", c: "#00b894", n: "Vihaan · 94%" },
    { l: "66%", t: "38%", w: "17%", h: "38%", c: "#f2a600", n: "Review · 62%" },
  ]
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-slate-800 to-slate-950 shadow-2xl">
      {boxes.map((b) => (
        <div key={b.n} className="absolute rounded-lg border-2" style={{ left: b.l, top: b.t, width: b.w, height: b.h, borderColor: b.c }}>
          <span className="absolute -top-5 left-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-black" style={{ background: b.c }}>
            {b.n}
          </span>
          <div className="absolute inset-x-[22%] top-[10%] aspect-square rounded-full bg-white/15" />
          <div className="absolute inset-x-[6%] bottom-0 h-[42%] rounded-t-full bg-white/10" />
        </div>
      ))}
      <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-medium text-white">
        <span className="size-1.5 animate-pulse rounded-full bg-white" /> LIVE · Room 101
      </span>
      <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-2xl bg-black/50 px-4 py-2.5 text-xs text-white backdrop-blur">
        <span>3 present · 1 needs review</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-400" /> Engagement 71%</span>
      </div>
    </div>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const { roles, activeRoleId, setActiveRole } = useStore()
  const [show, setShow] = React.useState(false)

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{ background: "radial-gradient(60% 50% at 20% 10%, rgba(37,125,224,.45), transparent), radial-gradient(50% 45% at 90% 90%, rgba(0,184,148,.30), transparent)" }}
        />
        <div className="relative flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-white text-slate-950">
            <HugeiconsIcon icon={ViewIcon} className="size-5" />
          </div>
          <span className="font-heading text-xl font-semibold">Chronosense</span>
        </div>

        <div className="relative flex flex-col gap-8">
          <Showcase />
          <div className="flex flex-col gap-3">
            <h2 className="font-heading text-4xl leading-tight font-semibold">
              Every classroom, <br /> understood in real time.
            </h2>
            <p className="max-w-md text-base text-slate-300">
              AI attendance, engagement and safety monitoring that gives teachers and principals the full picture, without the paperwork.
            </p>
          </div>
          <dl className="grid max-w-md grid-cols-3 gap-4">
            {stats.map(([v, l]) => (
              <div key={l}>
                <dt className="font-heading text-2xl font-semibold">{v}</dt>
                <dd className="text-xs text-slate-400">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative text-xs text-slate-500">© 2026 Chronosense. Student data stays on your school&apos;s infrastructure.</p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <HugeiconsIcon icon={ViewIcon} className="size-5" />
            </div>
            <span className="font-heading text-lg font-semibold">Chronosense</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to your school workspace.</p>
          </div>

          <form
            className="flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault()
              router.push("/dashboard")
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Work email</Label>
              <Input id="email" type="email" autoComplete="email" defaultValue="demo@school.in" className="h-11" />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="pw">Password</Label>
                <button type="button" className="text-xs text-primary hover:underline">Forgot password?</button>
              </div>
              <div className="relative">
                <Input id="pw" type={show ? "text" : "password"} autoComplete="current-password" defaultValue="password" className="h-11 pr-11" />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <HugeiconsIcon icon={show ? ViewOffIcon : ViewIcon} className="size-4" />
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox defaultChecked /> Keep me signed in
            </label>
            <Button type="submit" size="lg" className="h-11 w-full">
              Sign in
            </Button>
          </form>

          <div className="flex flex-col gap-3 rounded-2xl border border-dashed p-4">
            <p className="text-xs font-medium text-muted-foreground">Demo: sign in as</p>
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveRole(r.id)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm transition-colors",
                    r.id === activeRoleId ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
                  )}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
