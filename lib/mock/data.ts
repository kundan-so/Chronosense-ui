import { buildPermissions, fullPermissions } from "@/lib/rbac"
import type {
  AlertItem,
  AppUser,
  Camera,
  ClassRoom,
  Prediction,
  Role,
  Student,
  Teacher,
} from "@/lib/types"

export const roles: Role[] = [
  {
    id: "admin",
    name: "Admin",
    description: "Full access to every module and configuration.",
    system: true,
    permissions: fullPermissions(),
  },
  {
    id: "principal",
    name: "Principal",
    description: "School-wide visibility, approvals and reports.",
    system: true,
    permissions: buildPermissions({
      dashboard: ["view", "export"],
      students: ["view", "export"],
      classes: ["view"],
      teachers: ["view"],
      attendance: ["view", "export", "approve"],
      live: ["view"],
      alerts: ["view", "edit", "approve"],
      insights: ["view", "export"],
    }),
  },
  {
    id: "teacher",
    name: "Teacher",
    description: "Own classes: attendance review, alerts and insights.",
    system: true,
    permissions: buildPermissions({
      dashboard: ["view"],
      students: ["view", "create", "edit"],
      classes: ["view"],
      attendance: ["view", "edit", "approve"],
      live: ["view"],
      alerts: ["view", "edit"],
      insights: ["view"],
    }),
  },
  {
    id: "counsellor",
    name: "Counsellor",
    description: "Custom role: wellbeing insights and distress alerts.",
    system: false,
    permissions: buildPermissions({
      dashboard: ["view"],
      students: ["view"],
      alerts: ["view", "edit"],
      insights: ["view", "export"],
    }),
  },
]

export const users: AppUser[] = [
  { id: "u1", name: "Aarav Mehta", email: "aarav@school.in", roleId: "admin" },
  { id: "u2", name: "Dr. Kavita Rao", email: "kavita@school.in", roleId: "principal" },
  { id: "u3", name: "Neha Sharma", email: "neha@school.in", roleId: "teacher" },
  { id: "u4", name: "Rohit Iyer", email: "rohit@school.in", roleId: "teacher" },
  { id: "u5", name: "Sana Khan", email: "sana@school.in", roleId: "counsellor" },
]

export const teachers: Teacher[] = [
  { id: "t1", name: "Neha Sharma", email: "neha@school.in", phone: "98200 11001", subject: "Mathematics", classIds: ["c1"], roleId: "teacher", hue: 200 },
  { id: "t2", name: "Rohit Iyer", email: "rohit@school.in", phone: "98200 11002", subject: "Science", classIds: ["c2"], roleId: "teacher", hue: 150 },
  { id: "t3", name: "Meera Nair", email: "meera@school.in", phone: "98200 11003", subject: "English", classIds: ["c3"], roleId: "teacher", hue: 320 },
  { id: "t4", name: "Imran Qureshi", email: "imran@school.in", phone: "98200 11004", subject: "Social Studies", classIds: ["c4"], roleId: "teacher", hue: 30 },
  { id: "t5", name: "Pooja Desai", email: "pooja@school.in", phone: "98200 11005", subject: "Hindi", classIds: [], roleId: "teacher", hue: 270 },
]

export const classes: ClassRoom[] = [
  { id: "c1", name: "8-A", grade: "8", section: "A", room: "Room 101", teacherId: "t1", cameraId: "cam1", strength: 6 },
  { id: "c2", name: "8-B", grade: "8", section: "B", room: "Room 102", teacherId: "t2", cameraId: "cam2", strength: 6 },
  { id: "c3", name: "9-A", grade: "9", section: "A", room: "Room 201", teacherId: "t3", cameraId: "cam3", strength: 6 },
  { id: "c4", name: "10-A", grade: "10", section: "A", room: "Room 301", teacherId: "t4", cameraId: "cam4", strength: 6 },
]

export const cameras: Camera[] = [
  { id: "cam1", name: "Room 101 · Front", classId: "c1", status: "online" },
  { id: "cam2", name: "Room 102 · Front", classId: "c2", status: "online" },
  { id: "cam3", name: "Room 201 · Front", classId: "c3", status: "online" },
  { id: "cam4", name: "Room 301 · Front", classId: "c4", status: "offline" },
  { id: "cam5", name: "Corridor · Block A", classId: "", status: "online" },
  { id: "cam6", name: "Playground · North", classId: "", status: "online" },
]

const names = [
  "Aanya Verma", "Vihaan Gupta", "Ishita Patel", "Kabir Singh", "Diya Reddy", "Arjun Nair",
  "Saanvi Joshi", "Reyansh Kapoor", "Myra Bhatt", "Advait Menon", "Anika Das", "Vivaan Shah",
  "Kiara Malhotra", "Ayaan Khan", "Navya Pillai", "Rudra Chauhan", "Tara Sethi", "Dev Agarwal",
  "Zoya Ansari", "Krish Bansal", "Ira Banerjee", "Yash Rathore", "Riya Kulkarni", "Shaurya Jain",
]

export const students: Student[] = names.map((name, i) => ({
  id: `s${i + 1}`,
  rollNo: String(101 + i),
  name,
  classId: classes[Math.floor(i / 6)].id,
  guardian: `${name.split(" ")[1]} (Parent)`,
  phone: `97000 ${String(20000 + i * 37).padStart(5, "0")}`,
  enrolled: i % 7 !== 6,
  photos: i % 7 !== 6 ? 5 : 0,
  status: i === 11 ? "inactive" : "active",
  hue: (i * 47) % 360,
}))

const times = ["08:41", "08:43", "08:44", "08:46", "08:47", "08:49", "08:52", "08:55", "09:01", "09:04", "09:08", "09:12"]
const scores = [0.97, 0.94, 0.91, 0.88, 0.83, 0.79, 0.74, 0.69, 0.66, 0.62, 0.58, 0.55]

export const predictions: Prediction[] = times.map((time, i) => {
  const student = students[(i * 2) % students.length]
  return {
    id: `p${i + 1}`,
    studentId: student.id,
    score: scores[i],
    classId: student.classId,
    cameraId: classes.find((c) => c.id === student.classId)!.cameraId,
    time: `${time} AM`,
    status: i < 3 ? "verified" : "auto",
    hue: student.hue,
  }
})

export const alerts: AlertItem[] = [
  { id: "a1", type: "fall", severity: "critical", classId: "c4", cameraId: "cam6", time: "09:14 AM", description: "Student fell on playground; no staff within view for 40s.", status: "open", studentId: "s20" },
  { id: "a2", type: "fight", severity: "high", classId: "c2", cameraId: "cam2", time: "09:02 AM", description: "Physical altercation detected between two students.", status: "acknowledged", studentId: "s9" },
  { id: "a3", type: "distress", severity: "medium", classId: "c3", cameraId: "cam3", time: "08:50 AM", description: "Sustained nervous behaviour and withdrawn posture.", status: "open", studentId: "s14" },
  { id: "a4", type: "unknown-person", severity: "high", classId: "", cameraId: "cam5", time: "08:35 AM", description: "Unrecognised person in Block A corridor.", status: "resolved" },
  { id: "a5", type: "fidgeting", severity: "low", classId: "c1", cameraId: "cam1", time: "08:28 AM", description: "Repeated fidgeting for 12 minutes.", status: "open", studentId: "s3" },
]

export const attendanceTrend = [
  { day: "Mon", present: 92, late: 4 },
  { day: "Tue", present: 94, late: 3 },
  { day: "Wed", present: 90, late: 6 },
  { day: "Thu", present: 95, late: 2 },
  { day: "Fri", present: 91, late: 5 },
  { day: "Sat", present: 88, late: 4 },
  { day: "Today", present: 93, late: 3 },
]

export const engagementByClass = [
  { class: "8-A", excited: 38, neutral: 44, bored: 18 },
  { class: "8-B", excited: 29, neutral: 41, bored: 30 },
  { class: "9-A", excited: 45, neutral: 40, bored: 15 },
  { class: "10-A", excited: 22, neutral: 38, bored: 40 },
]

export const behaviourCounts = [
  { name: "Fidgeting", count: 34 },
  { name: "Nervous", count: 12 },
  { name: "Distracted", count: 27 },
  { name: "Drowsy", count: 9 },
  { name: "Disruptive", count: 6 },
]

export const hourlyEngagement = ["8", "9", "10", "11", "12", "1", "2"].map((h, r) => ({
  hour: `${h}:00`,
  values: [0, 1, 2, 3].map((c) => 40 + ((r * 13 + c * 17) % 50)),
}))
