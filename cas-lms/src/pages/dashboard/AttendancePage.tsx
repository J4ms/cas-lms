import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Loader2, Clock, Users, GraduationCap } from 'lucide-react'
import {
  createAttendance,
  getAttendance,
  getCourses,
  getEnrollments,
  getUsers,
  updateAttendance,
} from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeSync } from '../../context/RealtimeSyncContext'

interface User {
  id: number
  name: string
  role: 'admin' | 'teacher' | 'student'
}

interface AttendanceRecord {
  id: number
  name: string
  role: 'student' | 'teacher'
  date: string
  time: string
  status: 'present' | 'absent' | 'excused' | 'decision'
}

type EditableStatus = AttendanceRecord['status']
type AdminFilter = 'all' | 'student' | 'teacher'

interface RosterRow {
  userId: number
  name: string
  role: 'student' | 'teacher'
  attendanceId: number | null
  status: EditableStatus
  time: string
}

const statusColors: Record<EditableStatus, string> = {
  present: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  absent: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
  excused: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800',
  decision: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800',
}

function formatNowTime() {
  return new Date().toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export default function AttendancePage() {
  const { user } = useAuth()
  const { syncVersion } = useRealtimeSync()
  const [users, setUsers] = useState<User[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [teacherStudentIds, setTeacherStudentIds] = useState<Set<number>>(new Set())
  const [drafts, setDrafts] = useState<Record<number, RosterRow>>({})
  const [savingId, setSavingId] = useState<number | null>(null)
  const [bulkSaving, setBulkSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate())
  const [adminFilter, setAdminFilter] = useState<AdminFilter>('all')
  const [teacherTab, setTeacherTab] = useState<'students' | 'self'>('students')

  const isAdmin = user?.role === 'admin'
  const isTeacher = user?.role === 'teacher'
  const isStudent = user?.role === 'student'
  const canEdit = isAdmin || (isTeacher && teacherTab === 'students')

  useEffect(() => {
    async function fetchData() {
      if (!user) return
      try {
        const [usersRes, attendanceRes] = await Promise.all([getUsers(), getAttendance()])
        setUsers(usersRes.data)
        setAttendance(attendanceRes.data)

        if (isTeacher) {
          const [coursesRes, enrollRes] = await Promise.all([getCourses(), getEnrollments()])
          const myCourseIds = new Set(
            coursesRes.data
              .filter((c: { instructorId: number }) => Number(c.instructorId) === Number(user.id))
              .map((c: { id: number }) => Number(c.id)),
          )
          const ids = new Set<number>(
            enrollRes.data
              .filter((e: { courseId: number; status: string }) =>
                myCourseIds.has(Number(e.courseId)) && e.status === 'Active',
              )
              .map((e: { studentId: number }) => Number(e.studentId)),
          )
          setTeacherStudentIds(ids)
        }
      } catch (err) {
        console.error('Failed to fetch attendance data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user, syncVersion, isTeacher])

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const calendarDays: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) calendarDays.push(null)
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i)

  const today = new Date()
  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear()

  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })

  const selectedDateIso = useMemo(() => {
    if (!selectedDay) return null
    const d = new Date(year, month, selectedDay)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }, [month, selectedDay, year])

  const rosterUsers = useMemo(() => {
    if (isStudent && user) {
      return users.filter((u) => u.id === user.id && u.role === 'student') as Array<User & { role: 'student' }>
    }
    if (isTeacher) {
      if (teacherTab === 'self') {
        return users.filter((u) => u.id === user.id && u.role === 'teacher') as Array<User & { role: 'teacher' }>
      }
      return users.filter((u) => u.role === 'student' && teacherStudentIds.has(u.id)) as Array<
        User & { role: 'student' }
      >
    }
    if (isAdmin) {
      return users.filter((u) => {
        if (u.role !== 'student' && u.role !== 'teacher') return false
        if (adminFilter === 'all') return true
        return u.role === adminFilter
      }) as Array<User & { role: 'student' | 'teacher' }>
    }
    return []
  }, [users, user, isStudent, isTeacher, isAdmin, teacherStudentIds, adminFilter, teacherTab])

  const rosterRows = useMemo<RosterRow[]>(() => {
    if (!selectedDateIso) return []
    return rosterUsers.map((u) => {
      const existing = attendance.find(
        (entry) => entry.date === selectedDateIso && entry.name === u.name && entry.role === u.role,
      )
      return {
        userId: u.id,
        name: u.name,
        role: u.role,
        attendanceId: existing?.id ?? null,
        status: existing?.status ?? 'absent',
        time: existing?.time ?? formatNowTime(),
      }
    })
  }, [attendance, selectedDateIso, rosterUsers])

  useEffect(() => {
    const next: Record<number, RosterRow> = {}
    for (const row of rosterRows) next[row.userId] = row
    setDrafts(next)
  }, [rosterRows])

  const attendanceDays = useMemo(() => {
    const names = new Set(rosterUsers.map((u) => u.name))
    return new Set(
      attendance
        .filter((record) => {
          if (!names.has(record.name)) return false
          const parts = record.date.split('-')
          if (parts.length !== 3) return false
          const y = parseInt(parts[0], 10)
          const m = parseInt(parts[1], 10) - 1
          return m === month && y === year
        })
        .map((record) => {
          const parts = record.date.split('-')
          return parseInt(parts[2], 10)
        }),
    )
  }, [attendance, month, year, rosterUsers])

  const selectedDateLabel = useMemo(() => {
    if (!selectedDateIso) return 'Select a date'
    const parts = selectedDateIso.split('-')
    if (parts.length !== 3) return 'Select a date'
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10))
    return d.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }, [selectedDateIso])

  const getAllowedStatuses = (role: 'student' | 'teacher'): EditableStatus[] =>
    role === 'student' ? ['present', 'absent', 'excused'] : ['present', 'absent', 'decision']

  const getTagLabel = (entry: Pick<RosterRow, 'status' | 'role'>) => {
    if (entry.status === 'present') return 'Present'
    if (entry.status === 'absent') return 'Absent'
    return entry.role === 'student' ? 'Excused' : 'Teacher Decision'
  }

  const updateDraft = (userId: number, patch: Partial<RosterRow>) => {
    setDrafts((prev) => ({ ...prev, [userId]: { ...prev[userId], ...patch } }))
  }

  const handleSave = async (row: RosterRow) => {
    if (!selectedDateIso) return
    try {
      setSavingId(row.userId)
      const payload = {
        name: row.name,
        role: row.role,
        date: selectedDateIso,
        time: row.time,
        status: row.status,
      }
      if (row.attendanceId) {
        const res = await updateAttendance(row.attendanceId, payload)
        setAttendance((prev) => prev.map((e) => (e.id === row.attendanceId ? res.data : e)))
      } else {
        const res = await createAttendance(payload)
        setAttendance((prev) => [...prev, res.data])
      }
    } catch (error) {
      console.error('Failed to save attendance', error)
    } finally {
      setSavingId(null)
    }
  }

  const handleMarkAllPresent = async () => {
    if (!selectedDateIso || !canEdit) return
    setBulkSaving(true)
    const now = formatNowTime()
    try {
      for (const baseRow of rosterRows) {
        const row = { ...(drafts[baseRow.userId] ?? baseRow), status: 'present' as const, time: now }
        const payload = {
          name: row.name,
          role: row.role,
          date: selectedDateIso,
          time: now,
          status: 'present',
        }
        if (row.attendanceId) {
          const res = await updateAttendance(row.attendanceId, payload)
          setAttendance((prev) => prev.map((e) => (e.id === row.attendanceId ? res.data : e)))
        } else {
          const res = await createAttendance(payload)
          setAttendance((prev) => [...prev, res.data])
        }
      }
    } catch (error) {
      console.error('Bulk attendance save failed', error)
    } finally {
      setBulkSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Attendance</h2>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
          {isTeacher && (teacherTab === 'students' ? 'Mark attendance for students enrolled in your subjects. Set status and time of arrival.' : 'View your attendance record by date.')}
          {isAdmin && 'View and manage attendance for all students and teachers.'}
          {isStudent && 'View your attendance record by date.'}
        </p>
      </motion.div>

      {isTeacher && (
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'students', label: 'Student Roster', icon: GraduationCap },
            { id: 'self', label: 'My Attendance', icon: Users },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTeacherTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                teacherTab === id
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 border-slate-200 dark:border-dark-500 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      )}

      {isAdmin && (
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'all', label: 'All', icon: Users },
            { id: 'student', label: 'Students', icon: GraduationCap },
            { id: 'teacher', label: 'Teachers', icon: Users },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setAdminFilter(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                adminFilter === id
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 border-slate-200 dark:border-dark-500 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-3 text-xs">
        <span className="px-2 py-1 rounded-full border bg-blue-100 text-blue-700 border-blue-200">Blue = Present</span>
        <span className="px-2 py-1 rounded-full border bg-red-100 text-red-700 border-red-200">Red = Absent</span>
        <span className="px-2 py-1 rounded-full border bg-orange-100 text-orange-700 border-orange-200">
          Orange = Excused (student) / Decision (teacher)
        </span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-card dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-dark-600 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{monthName}</span>
            <div className="flex gap-1">
              <button
                onClick={() => setCurrentMonth(new Date(year, month - 1))}
                className="p-2 rounded-lg border border-slate-200 dark:border-dark-500 text-slate-400 hover:text-slate-600"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(year, month + 1))}
                className="p-2 rounded-lg border border-slate-200 dark:border-dark-500 text-slate-400 hover:text-slate-600"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => (
              <div key={day} className="text-center text-[10px] font-medium text-slate-400 py-1">
                {day}
              </div>
            ))}
            {calendarDays.map((day, i) => (
              <button
                key={i}
                type="button"
                disabled={!day}
                onClick={() => day && setSelectedDay(day)}
                className={`py-2.5 text-sm rounded-lg transition-all ${
                  !day
                    ? 'invisible'
                    : selectedDay === day
                    ? 'bg-primary-600 text-white font-medium'
                    : isToday(day)
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-700'
                }`}
              >
                <span className="block">{day}</span>
                {day && attendanceDays.has(day) && (
                  <span className="mx-auto mt-0.5 block w-1 h-1 rounded-full bg-blue-500" />
                )}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 bg-surface-card dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-dark-600 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">{selectedDateLabel}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{rosterRows.length} people listed</p>
            </div>
            {canEdit && rosterRows.length > 0 && (
              <button
                onClick={handleMarkAllPresent}
                disabled={bulkSaving}
                className="text-xs px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {bulkSaving ? 'Saving...' : 'Mark all present (now)'}
              </button>
            )}
          </div>

          <div className="space-y-3 max-h-[min(70vh,520px)] overflow-y-auto pr-1">
            {rosterRows.length > 0 ? (
              rosterRows.map((baseRow) => {
                const row = drafts[baseRow.userId] ?? baseRow
                return (
                  <div
                    key={baseRow.userId}
                    className="p-4 rounded-xl border border-slate-200 dark:border-dark-600 bg-white dark:bg-dark-700/40"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{row.name}</p>
                        <p className="text-[11px] text-slate-500 capitalize">{row.role}</p>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-1 rounded-full border font-semibold uppercase ${statusColors[row.status]}`}
                      >
                        {getTagLabel(row)}
                      </span>
                    </div>

                    {canEdit ? (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={row.status}
                            onChange={(e) =>
                              updateDraft(row.userId, { status: e.target.value as EditableStatus })
                            }
                            className="flex-1 min-w-[120px] rounded-lg border border-slate-200 dark:border-dark-500 bg-white dark:bg-dark-700 px-2 py-2 text-xs"
                          >
                            {getAllowedStatuses(row.role).map((status) => (
                              <option key={status} value={status}>
                                {status === 'decision' ? 'Teacher decision' : status}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <input
                              value={row.time}
                              onChange={(e) => updateDraft(row.userId, { time: e.target.value })}
                              className="w-28 rounded-lg border border-slate-200 dark:border-dark-500 bg-white dark:bg-dark-700 px-2 py-2 text-xs"
                              placeholder="08:30 AM"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => updateDraft(row.userId, { time: formatNowTime() })}
                            className="text-[10px] px-2 py-2 rounded-lg border border-slate-200 dark:border-dark-500 text-slate-500 hover:bg-slate-50 dark:hover:bg-dark-600"
                          >
                            Now
                          </button>
                        </div>
                        <button
                          onClick={() => handleSave(row)}
                          disabled={savingId === row.userId}
                          className="mt-2 text-xs px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-60"
                        >
                          {savingId === row.userId ? 'Saving...' : row.attendanceId ? 'Update' : 'Save'}
                        </button>
                      </>
                    ) : (
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        Status: <span className="font-medium capitalize">{row.status}</span>
                        <span className="text-slate-400 mx-2">·</span>
                        Time: <span className="font-medium">{row.time}</span>
                      </p>
                    )}
                  </div>
                )
              })
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">
                {isTeacher
                  ? 'No enrolled students found. Enroll students in your subjects first.'
                  : 'No records for this date.'}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
