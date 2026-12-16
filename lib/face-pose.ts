import type { NormalizedLandmark } from "@mediapipe/tasks-vision"

export interface Pose {
  /** + = user turned to their left, - = right. Roughly -1..1 */
  yaw: number
  /** + = looking up, - = down, relative to the calibrated baseline. */
  pitch: number
  /** raw nose-height ratio, used to calibrate the "front" baseline */
  pitchRatio: number
}

export interface ScanTarget {
  id: string
  label: string
  hint: string
  /** where the target marker is drawn (same units as Pose) */
  yaw: number
  pitch: number
}

/** Tune these to make poses stricter (bigger) or easier (smaller). */
export const THRESHOLDS = {
  /** front: how centred the face must be */
  frontYaw: 0.12,
  frontPitch: 0.1,
  /** left/right: minimum turn, in pose units (~0.7 ≈ 45°+) */
  side: 0.7,
  /** up/down: minimum tilt */
  up: 0.3,
  down: 0.3,
  /** how far off-axis the other angle may drift on side/tilt poses */
  offAxisPitch: 0.2,
  offAxisYaw: 0.25,
}

export const SCAN_TARGETS: ScanTarget[] = [
  { id: "front", label: "Front", hint: "Look straight at the camera", yaw: 0, pitch: 0 },
  { id: "left", label: "Left", hint: "Turn your head all the way to your left", yaw: THRESHOLDS.side + 0.1, pitch: 0 },
  { id: "right", label: "Right", hint: "Turn your head all the way to your right", yaw: -(THRESHOLDS.side + 0.1), pitch: 0 },
  { id: "up", label: "Up", hint: "Tilt your chin clearly upwards", yaw: 0, pitch: THRESHOLDS.up + 0.08 },
  { id: "down", label: "Down", hint: "Tilt your chin clearly downwards", yaw: 0, pitch: -(THRESHOLDS.down + 0.08) },
]

const DEFAULT_PITCH_BASELINE = 0.56

// FaceMesh indices: nose tip, face edges (cheeks), forehead top, chin
const NOSE = 1
const LEFT_EDGE = 234
const RIGHT_EDGE = 454
const TOP = 10
const CHIN = 152

/**
 * Cheap head-pose estimate from the nose position inside the face box.
 * Good enough for guided capture; the real pipeline should use the
 * facial transformation matrix / a server-side pose model.
 */
export function estimatePose(lm: NormalizedLandmark[], pitchBaseline = DEFAULT_PITCH_BASELINE): Pose {
  const width = lm[RIGHT_EDGE].x - lm[LEFT_EDGE].x
  const height = lm[CHIN].y - lm[TOP].y
  const yawRatio = (lm[NOSE].x - lm[LEFT_EDGE].x) / width
  const pitchRatio = (lm[NOSE].y - lm[TOP].y) / height
  return {
    yaw: (yawRatio - 0.5) * 2,
    pitch: (pitchBaseline - pitchRatio) * 2,
    pitchRatio,
  }
}

export function matchesTarget(p: Pose, t: ScanTarget) {
  const T = THRESHOLDS
  switch (t.id) {
    case "front":
      return Math.abs(p.yaw) <= T.frontYaw && Math.abs(p.pitch) <= T.frontPitch
    case "left":
      return p.yaw >= T.side && Math.abs(p.pitch) <= T.offAxisPitch
    case "right":
      return p.yaw <= -T.side && Math.abs(p.pitch) <= T.offAxisPitch
    case "up":
      return p.pitch >= T.up && Math.abs(p.yaw) <= T.offAxisYaw
    case "down":
      return p.pitch <= -T.down && Math.abs(p.yaw) <= T.offAxisYaw
    default:
      return false
  }
}

/** Human hint telling the user which way to move. */
export function guidance(p: Pose, t: ScanTarget) {
  const T = THRESHOLDS
  switch (t.id) {
    case "left":
      return p.yaw < T.side ? "Turn further to your left" : "Keep your head level"
    case "right":
      return p.yaw > -T.side ? "Turn further to your right" : "Keep your head level"
    case "up":
      return p.pitch < T.up ? "Tilt your chin higher" : "Face the camera, don't turn sideways"
    case "down":
      return p.pitch > -T.down ? "Tilt your chin lower" : "Face the camera, don't turn sideways"
    default:
      if (Math.abs(p.yaw) > T.frontYaw) return p.yaw > 0 ? "Turn a bit to your right" : "Turn a bit to your left"
      return p.pitch > 0 ? "Lower your chin a little" : "Raise your chin a little"
  }
}
