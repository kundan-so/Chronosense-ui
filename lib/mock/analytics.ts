import { classes as mockClasses, students, teachers as mockTeachers } from "@/lib/mock/data"
import type { ClassRoom, Teacher } from "@/lib/types"

export type Range = 7 | 14 | 30
export type Session = "all" | "morning" | "afternoon"
export interface Filters {
  range: Range
  teacherId: string
  classId: string
  session: Session
}
export const DEFAULT_FILTERS: Filters = { range: 7, teacherId: "all", classId: "all", session: "all" }

export interface DayPoint {
  date: string
  present: number
  late: number
  absent: number
  excited: number
  neutral: number
  bored: number
  alerts: number
  accuracy: number
  corrections: number
}

// deterministic pseudo-noise in [0,1)
const noise = (i: number, seed: number) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const clampPct = (n: number) => Math.max(0, Math.min(100, n))

// per-class baselines: [attendance, excited, bored]
const BASE: Record<string, [number, number, number]> = {
  c1: [94, 38, 18],
  c2: [91, 29, 30],
  c3: [95, 45, 15],
  c4: [88, 22, 40],
}
const ANCHOR = Date.UTC(2026, 11, 16)
const DAY = 86400000
const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

/** Last `n` school days (Mon–Sat) ending at the anchor, offset `skip` school days back. */
function schoolDays(n: number, skip: number) {
  const out: number[] = []
  let t = ANCHOR
  let seen = 0
  while (out.length < n) {
    if (new Date(t).getUTCDay() !== 0) {
      if (seen >= skip) out.push(t)
      seen++
    }
    t -= DAY
  }
  return out.reverse()
}

function classIds(f: Filters, classes: ClassRoom[]) {
  if (f.classId !== "all") return [f.classId]
  const scoped = f.teacherId === "all" ? classes : classes.filter((c) => c.teacherId === f.teacherId)
  return (scoped.length ? scoped : classes).map((c) => c.id)
}

function series(f: Filters, skip: number, classes: ClassRoom[]): DayPoint[] {
  const ids = classIds(f, classes)
  return schoolDays(f.range, skip).map((t, di) => {
    const k = Math.round(t / DAY)
    let att = 0, exc = 0, bor = 0
    for (const id of ids) {
      const [a, e, b] = BASE[id] ?? [92, 34, 24]
      const ci = Number(id.slice(1)) || 1
      att += a + (noise(k, ci) - 0.5) * 6 - (new Date(t).getUTCDay() === 6 ? 4 : 0)
      exc += e + (noise(k, ci + 10) - 0.5) * 12 + Math.sin(di / 2.2) * 3
      bor += b + (noise(k, ci + 20) - 0.5) * 10 - Math.sin(di / 2.2) * 3
    }
    att /= ids.length; exc /= ids.length; bor /= ids.length
    const shift = f.session === "morning" ? 6 : f.session === "afternoon" ? -7 : 0
    exc = clampPct(exc + shift)
    bor = clampPct(bor - shift)
    const neu = clampPct(100 - exc - bor)
    const late = Math.round((3 + noise(k, 3) * 4) * 10) / 10
    const present = Math.round(clampPct(att) * 10) / 10
    return {
      date: fmt.format(t),
      present,
      late,
      absent: Math.round((100 - present - late) * 10) / 10,
      excited: Math.round(exc),
      neutral: Math.round(neu),
      bored: Math.round(100 - Math.round(exc) - Math.round(neu)),
      alerts: Math.round((1 + noise(k, 5) * 5) * ids.length * (f.session === "all" ? 1 : 0.6)),
      accuracy: Math.round((93 + (di / f.range) * 3 + noise(k, 6) * 2.5) * 10) / 10,
      corrections: Math.round((4 + noise(k, 7) * 9 - (di / f.range) * 3) * ids.length * 0.6),
    }
  })
}

const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1)
const index = (d: DayPoint) => d.excited + d.neutral * 0.6

export function getAnalytics(f: Filters, classes: ClassRoom[] = mockClasses, teachers: Teacher[] = mockTeachers) {
  const days = series(f, 0, classes)
  const prev = series(f, f.range, classes)
  const kpi = (fn: (d: DayPoint) => number, digits = 1) => {
    const cur = avg(days.map(fn)), pr = avg(prev.map(fn))
    const r = (n: number) => Math.round(n * 10 ** digits) / 10 ** digits
    return { value: r(cur), delta: r(cur - pr) }
  }
  const sum = (fn: (d: DayPoint) => number, list: DayPoint[]) => list.reduce((a, d) => a + fn(d), 0)

  const emotion = [
    { key: "excited", label: "Excited", value: Math.round(avg(days.map((d) => d.excited))) },
    { key: "neutral", label: "Neutral", value: Math.round(avg(days.map((d) => d.neutral))) },
    { key: "bored", label: "Bored", value: Math.round(avg(days.map((d) => d.bored))) },
  ]

  const ids = classIds(f, classes)
  const scale = (f.range / 7) * (ids.length / 4) * (f.session === "all" ? 1 : 0.55)
  const behaviourTypes = ["fidgeting", "nervous", "distracted", "drowsy", "disruptive"] as const
  const behaviourBase = [34, 12, 27, 9, 6]
  const behaviourByClass = classes
    .filter((c) => ids.includes(c.id))
    .map((c, ci) => ({
      class: c.name,
      ...Object.fromEntries(
        behaviourTypes.map((b, bi) => [b, Math.round(behaviourBase[bi] * (f.range / 7) * (0.6 + noise(ci + 1, bi + 40) * 0.9) * (f.session === "all" ? 1 : 0.55) / 1.4)]),
      ),
    })) as ({ class: string } & Record<(typeof behaviourTypes)[number], number>)[]
  const behaviourTotals = behaviourTypes.map((b) => ({
    type: b,
    count: behaviourByClass.reduce((a, r) => a + r[b], 0),
  }))

  const alertTypes = [
    { type: "Fall / injury", critical: 1, high: 1, medium: 2, low: 0 },
    { type: "Fight", critical: 0, high: 2, medium: 1, low: 1 },
    { type: "Distress", critical: 0, high: 1, medium: 4, low: 2 },
    { type: "Unknown person", critical: 0, high: 2, medium: 0, low: 1 },
    { type: "Fidgeting", critical: 0, high: 0, medium: 2, low: 9 },
  ].map((r) => ({
    type: r.type,
    critical: Math.round(r.critical * scale * 1.5),
    high: Math.round(r.high * scale * 1.5),
    medium: Math.round(r.medium * scale * 1.5),
    low: Math.round(r.low * scale * 1.5),
  }))

  const days6 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const periods = ["8:00", "9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00"]
  const heat = periods.map((p, r) => ({
    period: p,
    cells: days6.map((d, c) => {
      const dip = r === 4 || r === 5 ? -14 : r === 7 ? -10 : r < 2 ? 6 : 0
      const sess = f.session === "morning" && r > 3 ? null : f.session === "afternoon" && r <= 3 ? null : 1
      return sess === null ? null : Math.round(clampPct(68 + dip + (noise(r * 7 + c, 60 + ids.length) - 0.5) * 24))
    }),
  }))

  const attention = students
    .filter((s) => ids.includes(s.classId))
    .map((s, i) => {
      const n = Number(s.id.slice(1))
      const score = Math.round(35 + noise(n, 70) * 55)
      return {
        id: s.id,
        name: s.name,
        classId: s.classId,
        score,
        flags: Math.round((1 - score / 100) * 10 + noise(n, 71) * 3),
        trend: Array.from({ length: 7 }, (_, j) => ({ v: Math.round(score + (noise(n * 9 + j, 72) - 0.5) * 24 + (i % 3 === 0 ? -j * 2 : j)) })),
        main: ["Bored", "Fidgeting", "Nervous", "Drowsy", "Distracted"][n % 5],
      }
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 8)

  const classCompare = classes.map((c) => {
    const [a, e, b] = BASE[c.id] ?? [92, 34, 24]
    return { class: c.name, id: c.id, attendance: a, engagement: Math.round(e + (100 - e - b) * 0.6) }
  })

  const teacherCompare = teachers
    .map((t) => {
      const tc = classes.filter((c) => c.teacherId === t.id)
      if (!tc.length) return null
      const m = (i: 0 | 1 | 2) => avg(tc.map((c) => (BASE[c.id] ?? [92, 34, 24])[i]))
      const e = m(1), b = m(2)
      return {
        teacher: t.name,
        id: t.id,
        classes: tc.map((c) => c.name).join(", "),
        engagement: Math.round(e + (100 - e - b) * 0.6),
        bored: Math.round(b),
        attendance: Math.round(m(0)),
      }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.engagement - a.engagement)

  const confidence = ["50–60", "60–70", "70–80", "80–90", "90–100"].map((bucket, i) => ({
    bucket,
    count: Math.round([6, 14, 38, 96, 210][i] * (f.range / 7) * (ids.length / 4)),
  }))

  return {
    days,
    kpis: {
      attendance: kpi((d) => d.present),
      engagement: kpi(index, 0),
      alerts: { value: sum((d) => d.alerts, days), delta: sum((d) => d.alerts, days) - sum((d) => d.alerts, prev) },
      accuracy: kpi((d) => d.accuracy),
      corrections: { value: sum((d) => d.corrections, days), delta: sum((d) => d.corrections, days) - sum((d) => d.corrections, prev) },
    },
    emotion,
    behaviourTypes: [...behaviourTypes],
    behaviourByClass,
    behaviourTotals,
    alertTypes,
    heat,
    days6,
    attention,
    classCompare,
    teacherCompare,
    confidence,
  }
}
