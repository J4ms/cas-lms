import axios from 'axios'

// ─── SERVER CONFIGURATION ────────────────────────────────────────────────────
// The mobile app connects to the XAMPP PHP backend.
//
// Make sure XAMPP Apache is running and cas-lms-backend is in htdocs.
//
// Your PC's local IP: 192.168.1.4
// Phone and PC must be on the same WiFi network.
//
// Physical device (same WiFi): 'http://192.168.1.4/cas-lms-backend'
// Android emulator:            'http://10.0.2.2/cas-lms-backend'
// iOS simulator:               'http://localhost/cas-lms-backend'
//
export const API_BASE_URL = 'http://192.168.1.4/cas-lms-backend'

export function resolveAvatarUrl(avatar?: string): string | undefined {
  if (!avatar) return undefined
  const base = API_BASE_URL.replace(/\/$/, '')
  if (/^https?:\/\//i.test(avatar)) {
    const m = avatar.match(/\/uploads\/avatars\/[^?#]+/i)
    if (m) return `${base}${m[0]}`
    return avatar
  }
  return `${base}${avatar.startsWith('/') ? avatar : `/${avatar}`}`
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const loginUser = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data
}

// ─── AVATAR UPLOAD ────────────────────────────────────────────────────────────
export const uploadAvatar = async (userId: number, imageUri: string) => {
  const filename = imageUri.split('/').pop() ?? 'avatar.jpg'
  const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg'
  const mimeMap: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' }
  const type = mimeMap[ext] ?? 'image/jpeg'

  const form = new FormData()
  form.append('avatar', { uri: imageUri, name: filename, type } as unknown as Blob)

  const res = await api.post(`/upload/avatar/${userId}`, form, {
    headers: { 'Content-Type': undefined },
    timeout: 60000,
  })
  return res.data as { avatarUrl: string }
}

// ─── USERS ────────────────────────────────────────────────────────────────────
export const getUsers = () => api.get('/users')
export const getUserById = (id: number) => api.get(`/users/${id}`)
export const getUsersByRole = (role: string) => api.get(`/users?role=${role}`)
export const createUser = (data: Record<string, unknown>) => api.post('/users', data)
export const updateUser = (id: number, data: Record<string, unknown>) => api.patch(`/users/${id}`, data)
export const resetUserPassword = (id: number, password: string) =>
  api.post(`/users/${id}/reset-password`, { password })
export const deleteUser = (id: number) => api.delete(`/users/${id}`)
export const flagUser = (id: number, flagged: boolean, flagReason: string) =>
  api.patch(`/users/${id}`, { flagged, flagReason })

// ─── COURSES ──────────────────────────────────────────────────────────────────
export const getCourses = () => api.get('/courses')
export const getCourseById = (id: number) => api.get(`/courses/${id}`)
export const getCourseByJoinCode = (code: string) => api.get(`/courses?joinCode=${code}`)
export const createCourse = (data: Record<string, unknown>) => api.post('/courses', data)
export const updateCourse = (id: number, data: Record<string, unknown>) => api.patch(`/courses/${id}`, data)
export const deleteCourse = (id: number) => api.delete(`/courses/${id}`)

// ─── ENROLLMENTS ──────────────────────────────────────────────────────────────
export const getEnrollments = () => api.get('/enrollments')
export const getEnrollmentsByStudent = (studentId: number) => api.get(`/enrollments?studentId=${studentId}`)
export const getEnrollmentsByCourse = (courseId: number) => api.get(`/enrollments?courseId=${courseId}`)
export const createEnrollment = (data: Record<string, unknown>) => api.post('/enrollments', data)
export const updateEnrollment = (id: number, data: Record<string, unknown>) => api.patch(`/enrollments/${id}`, data)
export const deleteEnrollment = (id: number) => api.delete(`/enrollments/${id}`)

// ─── LESSONS ──────────────────────────────────────────────────────────────────
export const getLessonsByCourse = (courseId: number) => api.get(`/lessons?courseId=${courseId}`)
export const createLesson = (data: Record<string, unknown>) => api.post('/lessons', data)
export const updateLesson = (id: number, data: Record<string, unknown>) => api.patch(`/lessons/${id}`, data)
export const deleteLesson = (id: number) => api.delete(`/lessons/${id}`)

// ─── ASSESSMENTS ──────────────────────────────────────────────────────────────
export const getAssessmentsByCourse = (courseId: number) => api.get(`/assessments?courseId=${courseId}`)
export const createAssessment = (data: Record<string, unknown>) => api.post('/assessments', data)
export const updateAssessment = (id: number, data: Record<string, unknown>) => api.patch(`/assessments/${id}`, data)
export const deleteAssessment = (id: number) => api.delete(`/assessments/${id}`)

// ─── ASSESSMENT SUBMISSIONS ───────────────────────────────────────────────────
export const getAssessmentSubmissionsByStudent = (studentId: number) =>
  api.get(`/assessmentSubmissions?studentId=${studentId}`)
export const getAssessmentSubmissionsByAssessment = (assessmentId: number) =>
  api.get(`/assessmentSubmissions?assessmentId=${assessmentId}`)
export const createAssessmentSubmission = (data: Record<string, unknown>) =>
  api.post('/assessmentSubmissions', data)
export const updateAssessmentSubmission = (id: number, data: Record<string, unknown>) =>
  api.patch(`/assessmentSubmissions/${id}`, data)

// ─── GRADES ───────────────────────────────────────────────────────────────────
export const getGrades = () => api.get('/grades')
export const getGradesByStudent = (studentId: number) => api.get(`/grades?studentId=${studentId}`)
export const getGradesByCourse = (courseId: number) => api.get(`/grades?courseId=${courseId}`)
export const createGrade = (data: Record<string, unknown>) => api.post('/grades', data)
export const updateGrade = (id: number, data: Record<string, unknown>) => api.patch(`/grades/${id}`, data)
export const deleteGrade = (id: number) => api.delete(`/grades/${id}`)

// ─── MESSAGES ─────────────────────────────────────────────────────────────────
export const getMessages = () => api.get('/messages')
export const createMessage = (data: Record<string, unknown>) => api.post('/messages', data)
export const markMessageRead = (id: number) => api.patch(`/messages/${id}`, { read: true })

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
export const getNotifications = (userId: number) =>
  api.get(`/notifications?userId=${userId}`)
export const markNotificationRead = (id: number) =>
  api.patch(`/notifications/${id}`, { isRead: true })
export const markAllNotificationsRead = (userId: number) =>
  api.patch(`/notifications/read-all/${userId}`, {})
export const createNotification = (data: Record<string, unknown>) =>
  api.post('/notifications', data)

// ─── ANNOUNCEMENTS ────────────────────────────────────────────────────────────
export const getAnnouncements = () => api.get('/announcements')
export const createAnnouncement = (data: Record<string, unknown>) => api.post('/announcements', data)

// ─── EVENTS ───────────────────────────────────────────────────────────────────
export const getEvents = () => api.get('/events')
export const createEvent = (data: Record<string, unknown>) => api.post('/events', data)

export default api
