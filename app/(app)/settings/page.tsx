"use client"

import { toast } from "sonner"

import { ModuleGuard } from "@/components/shared/guard"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

const toggles = [
  ["Auto-mark attendance", "Mark students present when recognised above the confidence threshold.", true],
  ["Emotion & engagement tracking", "Analyse expressions to estimate excitement or boredom.", true],
  ["Behaviour detection", "Detect fidgeting, nervousness and fights.", true],
  ["Emergency detection", "Detect falls and injuries, escalate when no staff is nearby.", true],
  ["Blur faces of non-enrolled people", "Privacy protection on stored snapshots.", false],
] as const

export default function SettingsPage() {
  return (
    <ModuleGuard module="settings">
      <PageHeader title="Settings" description="AI thresholds, privacy and notifications." />
      <Card>
        <CardHeader>
          <CardTitle>AI detection</CardTitle>
          <CardDescription>Applies to all classrooms.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {toggles.map(([t, d, v]) => (
            <div key={t} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">{t}</p>
                <p className="text-xs text-muted-foreground">{d}</p>
              </div>
              <Switch defaultChecked={v} />
            </div>
          ))}
          <div className="flex max-w-xs flex-col gap-2">
            <Label htmlFor="thr">Recognition confidence threshold (%)</Label>
            <Input id="thr" type="number" defaultValue={80} />
            <p className="text-xs text-muted-foreground">Below this, attendance goes to teacher review.</p>
          </div>
          <div><Button onClick={() => toast.success("Settings saved")}>Save changes</Button></div>
        </CardContent>
      </Card>
    </ModuleGuard>
  )
}
