"use client"

import * as React from "react"
import type { FaceLandmarker } from "@mediapipe/tasks-vision"
import { toast } from "sonner"

import { FaceThumb } from "@/components/shared/face-thumb"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { estimatePose, guidance, matchesTarget, SCAN_TARGETS, type Pose } from "@/lib/face-pose"
import { cn } from "@/lib/utils"

/** dataURL of the captured frame, or "mock" when no camera was available. */
export type Capture = string

const HOLD_MS = 900
const clamp = (n: number) => Math.min(95, Math.max(5, n))
type Mode = "auto" | "manual"
type Status = "loading" | "ready" | "no-camera"

export function FaceScan({ onChange }: { onChange?: (captures: Record<string, Capture>) => void }) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const landmarkerRef = React.useRef<FaceLandmarker | null>(null)
  const [mode, setMode] = React.useState<Mode>("auto")
  const [status, setStatus] = React.useState<Status>("loading")
  const [captures, setCaptures] = React.useState<Record<string, Capture>>({})
  const [stepIdx, setStepIdx] = React.useState(0)
  const [pose, setPose] = React.useState<Pose | null>(null)
  const [hold, setHold] = React.useState(0)
  const [bright, setBright] = React.useState(true)
  const [flash, setFlash] = React.useState(false)

  const baselineRef = React.useRef<number | undefined>(undefined)
  const holdStart = React.useRef<number | null>(null)
  const cooldown = React.useRef(0)
  const stateRef = React.useRef({ mode, stepIdx, captures })
  React.useEffect(() => {
    stateRef.current = { mode, stepIdx, captures }
  })

  const target = SCAN_TARGETS[Math.min(stepIdx, SCAN_TARGETS.length - 1)]
  const done = Object.keys(captures).length === SCAN_TARGETS.length

  const capture = React.useCallback(
    (poseAtCapture?: Pose | null) => {
      const { stepIdx: idx, captures: caps } = stateRef.current
      const t = SCAN_TARGETS[idx]
      if (!t || caps[t.id]) return
      let data: Capture = "mock"
      const v = videoRef.current
      if (v && v.videoWidth) {
        const c = document.createElement("canvas")
        c.width = 320
        c.height = Math.round((320 * v.videoHeight) / v.videoWidth)
        const ctx = c.getContext("2d")!
        ctx.drawImage(v, 0, 0, c.width, c.height)
        data = c.toDataURL("image/jpeg", 0.8)
      }
      if (t.id === "front" && poseAtCapture) baselineRef.current = poseAtCapture.pitchRatio
      const next = { ...caps, [t.id]: data }
      setCaptures(next)
      onChange?.(next)
      setFlash(true)
      setTimeout(() => setFlash(false), 150)
      holdStart.current = null
      setHold(0)
      cooldown.current = performance.now() + 700
      const nextIdx = SCAN_TARGETS.findIndex((x) => !next[x.id])
      setStepIdx(nextIdx === -1 ? SCAN_TARGETS.length : nextIdx)
    },
    [onChange],
  )

  // camera + model setup
  React.useEffect(() => {
    let stream: MediaStream | undefined
    let raf = 0
    let cancelled = false
    const canvas = document.createElement("canvas")
    canvas.width = 32
    canvas.height = 24
    let lastBright = 0

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } })
        if (cancelled) return
        const v = videoRef.current!
        v.srcObject = stream
        await v.play()
      } catch {
        if (!cancelled) setStatus("no-camera")
        return
      }
      try {
        const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision")
        const fileset = await FilesetResolver.forVisionTasks("/mediapipe/wasm")
        landmarkerRef.current = await FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: "/mediapipe/face_landmarker.task" },
          runningMode: "VIDEO",
          numFaces: 1,
        })
      } catch (e) {
        console.error("Face landmarker failed", e)
        toast.error("Face model failed to load — use manual capture.")
        setMode("manual")
      }
      if (cancelled) return
      setStatus("ready")

      let lastTime = -1
      const loop = () => {
        raf = requestAnimationFrame(loop)
        const v = videoRef.current
        const lm = landmarkerRef.current
        if (!v || !lm || v.readyState < 2 || v.currentTime === lastTime) return
        lastTime = v.currentTime
        const now = performance.now()

        if (now - lastBright > 500) {
          lastBright = now
          const ctx = canvas.getContext("2d")!
          ctx.drawImage(v, 0, 0, 32, 24)
          const d = ctx.getImageData(0, 0, 32, 24).data
          let sum = 0
          for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
          setBright(sum / (d.length / 4) > 55)
        }

        const res = lm.detectForVideo(v, now)
        const face = res.faceLandmarks[0]
        if (!face) {
          setPose(null)
          holdStart.current = null
          setHold(0)
          return
        }
        const p = estimatePose(face, baselineRef.current)
        setPose(p)

        const { mode: m, stepIdx: idx } = stateRef.current
        const t = SCAN_TARGETS[idx]
        if (m !== "auto" || !t || now < cooldown.current) return
        if (matchesTarget(p, t)) {
          holdStart.current ??= now
          const prog = Math.min((now - holdStart.current) / HOLD_MS, 1)
          setHold(prog)
          if (prog >= 1) capture(p)
        } else {
          holdStart.current = null
          setHold(0)
        }
      }
      loop()
    }
    start()
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
      landmarkerRef.current?.close()
      landmarkerRef.current = null
    }
  }, [capture])

  const aligned = pose && !done ? matchesTarget(pose, target) : false
  const hintText = done
    ? "All angles captured"
    : status === "no-camera"
      ? "No camera available — capture placeholder frames to continue"
      : !pose
        ? "Position your face inside the oval"
        : !bright
          ? "Too dark — add more light"
          : aligned
            ? mode === "auto"
              ? "Hold still…"
              : "Aligned — press capture"
            : guidance(pose, target)

  function retake(id: string) {
    const idx = SCAN_TARGETS.findIndex((t) => t.id === id)
    const next = { ...captures }
    delete next[id]
    setCaptures(next)
    onChange?.(next)
    setStepIdx(idx)
    holdStart.current = null
    setHold(0)
    cooldown.current = Infinity
    setTimeout(() => {
      cooldown.current = 0
    }, 700)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
            <TabsList>
              <TabsTrigger value="auto">Auto-capture</TabsTrigger>
              <TabsTrigger value="manual">Manual</TabsTrigger>
            </TabsList>
          </Tabs>
          <Badge variant={bright ? "outline" : "destructive"}>{bright ? "Lighting OK" : "Low light"}</Badge>
        </div>

        <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-3xl bg-black">
          <video ref={videoRef} playsInline muted className="size-full -scale-x-100 object-cover" />
          {status === "no-camera" && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted text-center text-sm text-muted-foreground">
              Camera unavailable or permission denied.
              <br />
              Placeholder capture mode.
            </div>
          )}
          {status === "loading" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm text-white">
              Starting camera &amp; face model…
            </div>
          )}
          <div
            className={cn(
              "pointer-events-none absolute inset-0 m-auto aspect-[3/4] h-[82%] rounded-[50%] border-4 transition-colors",
              aligned ? "border-emerald-400" : "border-white/70",
            )}
          >
            {/* target marker (where the nose should be) */}
            <span
              className="absolute size-6 -translate-1/2 rounded-full border-2 border-dashed border-emerald-300"
              style={{ left: `${clamp(50 - target.yaw * 55)}%`, top: `${clamp(50 - target.pitch * 110)}%` }}
            />
            {/* live head position */}
            {pose && (
              <span
                className={cn("absolute size-3 -translate-1/2 rounded-full", aligned ? "bg-emerald-400" : "bg-white")}
                style={{ left: `${clamp(50 - pose.yaw * 55)}%`, top: `${clamp(50 - pose.pitch * 110)}%` }}
              />
            )}
          </div>
          {flash && <div className="absolute inset-0 bg-white/80" />}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
            <p className="text-sm font-medium">{done ? "Scan complete" : `${target.label}: ${target.hint}`}</p>
            <p className="text-xs opacity-80">{hintText}</p>
            {mode === "auto" && !done && <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                <div className="h-full bg-emerald-400" style={{ width: `${hold * 100}%` }} />
              </div>}
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          {mode === "manual" && !done && (
            <Button size="lg" onClick={() => capture(pose)} disabled={status === "loading"}>
              Capture {target.label.toLowerCase()}
            </Button>
          )}
          {mode === "auto" && status === "no-camera" && !done && (
            <Button size="lg" variant="outline" onClick={() => capture(null)}>
              Capture placeholder
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-semibold">Angles</h3>
          <span className="text-xs text-muted-foreground">
            {Object.keys(captures).length}/{SCAN_TARGETS.length}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {SCAN_TARGETS.map((t, i) => {
            const c = captures[t.id]
            return (
              <div key={t.id} className="flex flex-col gap-1">
                <div
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-xl border bg-muted",
                    i === stepIdx && !done && "ring-2 ring-primary",
                  )}
                >
                  {c &&
                    (c === "mock" ? (
                      <FaceThumb hue={i * 70} className="absolute inset-0 size-full rounded-none" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c} alt={t.label} className="absolute inset-0 size-full -scale-x-100 object-cover" />
                    ))}
                  {!c && i !== stepIdx && (
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] text-muted-foreground">Pending</span>
                  )}
                  {!c && i === stepIdx && (
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium text-primary">Next</span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="font-medium">{c ? "✓ " : ""}{t.label}</span>
                  {c && (
                    <button type="button" onClick={() => retake(t.id)} className="text-primary underline-offset-2 hover:underline">
                      Retake
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <p className="text-xs text-muted-foreground">Use Retake under any angle to redo just that one — works in both Auto and Manual mode.</p>
      </div>
    </div>
  )
}
