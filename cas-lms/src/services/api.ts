import axios from 'axios'

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://192.168.1.4/cas-lms-backend'

/** Build a loadable avatar URL (handles relative paths from DB) */
export function resolveAvatarUrl(avatar?: string): string | undefined {
  if (!avatar) return undefined
  const base = API_BASE.replace(/\/$/, '')
  if (/^https?:\/\//i.test(avatar)) {
    const m = avatar.match(/\/uploads\/avatars\/[^?#]+/i)
    if (m) return `${base}${m[0]}`
    return avatar
  }
  return `${base}${avatar.startsWith('/') ? avatar : `/${avatar}`}`
}

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

// Users
export const getUsers = () => api.get('/users')
export const getUserById = (id: number) => api.get(`/users/${id}`)
export const getUsersByRole = (role: string) => api.get(`/users?role=${role}`)
export const createUser = (data: Record<string, unknown>) => api.post('/users', data)
export const updateUser = (id: number, data: Record<string, unknown>) => api.patch(`/users/${id}`, data)
export const resetUserPassword = (id: number, password: string) =>
  api.post(`/users/${id}/reset-password`, { password })
export const deleteUser = (id: number) => api.delete(`/users/${id}`)

// Flag user
export const flagUser = (id: number, flagged: boolean, flagReason: string) =>
  api.patch(`/users/${id}`, { flagged, flagReason })

// Courses
export const getCourses = () => api.get('/courses')
export const getCourseById = (id: number) => api.get(`/courses/${id}`)
export const getCourseByJoinCode = (code: string) => api.get(`/courses?joinCode=${code}`)
export const createCourse = (data: Record<string, unknown>) => api.post('/courses', data)
export const updateCourse = (id: number, data: Record<string, unknown>) => api.patch(`/courses/${id}`, data)
export const deleteCourse = (id: number) => api.delete(`/courses/${id}`)

// Enrollments
export const getEnrollments = () => api.get('/enrollments')
export const getEnrollmentsByStudent = (studentId: number) => api.get(`/enrollments?studentId=${studentId}`)
export const getEnrollmentsByCourse = (courseId: number) => api.get(`/enrollments?courseId=${courseId}`)
export const createEnrollment = (data: Record<string, unknown>) => api.post('/enrollments', data)
export const updateEnrollment = (id: number, data: Record<string, unknown>) => api.patch(`/enrollments/${id}`, data)
export const deleteEnrollment = (id: number) => api.delete(`/enrollments/${id}`)

// Messages
export const getMessages = () => api.get('/messages')
export const getMessagesByUser = (userId: number) => api.get(`/messages?senderId=${userId}`)
export const getMessagesForUser = (userId: number) => api.get(`/messages?receiverId=${userId}`)
export const createMessage = (data: Record<string, unknown>) => api.post('/messages', data)
export const markMessageRead = (id: number) => api.patch(`/messages/${id}`, { read: true })

// Notifications
export const getNotifications = (userId: number) => api.get(`/notifications?userId=${userId}`)
export const getUnreadNotifications = (userId: number) => api.get(`/notifications?userId=${userId}&isRead=0`)
export const markNotificationRead = (id: number) => api.patch(`/notifications/${id}`, { isRead: true })
export const markAllNotificationsRead = (userId: number) => api.patch(`/notifications/read-all/${userId}`, {})
export const createNotification = (data: Record<string, unknown>) => api.post('/notifications', data)

// Announcements
export const getAnnouncements = () => api.get('/announcements')
export const createAnnouncement = (data: Record<string, unknown>) => api.post('/announcements', data)

// Events
export const getEvents = () => api.get('/events')
export const createEvent = (data: Record<string, unknown>) => api.post('/events', data)
export const getAttendance = () => api.get('/attendance')
export const createAttendance = (data: Record<string, unknown>) => api.post('/attendance', data)
export const updateAttendance = (id: number, data: Record<string, unknown>) => api.patch(`/attendance/${id}`, data)

// Grade weights
export const getGradeWeights = () => api.get('/gradeWeights')
export const updateGradeWeight = (id: number, weight: number) => api.patch(`/gradeWeights/${id}`, { weight })

// Lessons
export const getLessons = () => api.get('/lessons')
export const getLessonsByCourse = (courseId: number) => api.get(`/lessons?courseId=${courseId}`)
export const createLesson = (data: Record<string, unknown>) => api.post('/lessons', data)
export const updateLesson = (id: number, data: Record<string, unknown>) => api.patch(`/lessons/${id}`, data)
export const deleteLesson = (id: number) => api.delete(`/lessons/${id}`)

// Assessments
export const getAssessments = () => api.get('/assessments')
export const getAssessmentsByCourse = (courseId: number) => api.get(`/assessments?courseId=${courseId}`)
export const createAssessment = (data: Record<string, unknown>) => api.post('/assessments', data)
export const updateAssessment = (id: number, data: Record<string, unknown>) => api.patch(`/assessments/${id}`, data)
export const deleteAssessment = (id: number) => api.delete(`/assessments/${id}`)

// Assessment Submissions
export const getAssessmentSubmissions = () => api.get('/assessmentSubmissions')
export const getAssessmentSubmissionsByAssessment = (assessmentId: number) => api.get(`/assessmentSubmissions?assessmentId=${assessmentId}`)
export const getAssessmentSubmissionsByStudent = (studentId: number) => api.get(`/assessmentSubmissions?studentId=${studentId}`)
export const createAssessmentSubmission = (data: Record<string, unknown>) => api.post('/assessmentSubmissions', data)
export const updateAssessmentSubmission = (id: number, data: Record<string, unknown>) => api.patch(`/assessmentSubmissions/${id}`, data)

// Grades
export const getGrades = () => api.get('/grades')
export const getGradesByStudent = (studentId: number) => api.get(`/grades?studentId=${studentId}`)
export const getGradesByCourse = (courseId: number) => api.get(`/grades?courseId=${courseId}`)
export const createGrade = (data: Record<string, unknown>) => api.post('/grades', data)
export const updateGrade = (id: number, data: Record<string, unknown>) => api.patch(`/grades/${id}`, data)
export const deleteGrade = (id: number) => api.delete(`/grades/${id}`)

// Activities
export const getActivities = () => api.get('/activities')
export const getActivitiesByCourse = (courseId: number) => api.get(`/activities?courseId=${courseId}`)
export const createActivity = (data: Record<string, unknown>) => api.post('/activities', data)
export const updateActivity = (id: number, data: Record<string, unknown>) => api.patch(`/activities/${id}`, data)
export const deleteActivity = (id: number) => api.delete(`/activities/${id}`)

// Submissions
export const getSubmissions = () => api.get('/submissions')
export const getSubmissionsByActivity = (activityId: number) => api.get(`/submissions?activityId=${activityId}`)
export const getSubmissionsByStudent = (studentId: number) => api.get(`/submissions?studentId=${studentId}`)
export const createSubmission = (data: Record<string, unknown>) => api.post('/submissions', data)
export const updateSubmission = (id: number, data: Record<string, unknown>) => api.patch(`/submissions/${id}`, data)

// Auth
export const loginUser = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password })
  return res.data
}

// Avatar upload (do not set Content-Type — axios/browser adds multipart boundary)
export const uploadAvatar = async (userId: number, imageFile: File) => {
  const form = new FormData()
  form.append('avatar', imageFile)
  const res = await api.post(`/upload/avatar/${userId}`, form, {
    headers: { 'Content-Type': undefined },
    timeout: 60000,
  })
  return res.data as { avatarUrl: string }
}

export default api
