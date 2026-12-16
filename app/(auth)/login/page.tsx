"use client"

import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { ViewIcon } from "@hugeicons/core-free-icons"

import { useStore } from "@/components/providers/app-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function LoginPage() {
  const router = useRouter()
  const { roles, activeRoleId, setActiveRole } = useStore()

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <HugeiconsIcon icon={ViewIcon} className="size-6" />
          </div>
          <CardTitle className="font-heading text-xl">Chronosense</CardTitle>
          <CardDescription>AI vision monitoring for schools</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              router.push("/dashboard")
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue="demo@school.in" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="pw">Password</Label>
              <Input id="pw" type="password" defaultValue="password" />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Sign in as (demo)</Label>
              <Select value={activeRoleId} onValueChange={(v) => v && setActiveRole(v)}>
                <SelectTrigger className="w-full">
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
            </div>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
