import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Modal, FlatList, TextInput, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, Avatar, SectionHeader, EmptyState, Button, Input, fonts } from '../../components/ui'
import { getCourses, getLessonsByCourse, getAssessmentsByCourse, getGradesByCourse, getUsers, createLesson, createAssessment, createGrade, updateGrade, deleteGrade, getEnrollmentsByCourse, createEnrollment, updateCourse } from '../../services/api'

interface Question { id: string; type: 'multiple_choice'|'identification'|'select_multiple'; question: string; options?: string[]; correctAnswer?: string; correctAnswers?: string[]; points: number }

export default function TeacherDashboardScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const { addNotification, notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [courses, setCourses] = useState<any[]>([])
  const [selectedCourse, setSelectedCourse] = useState<any>(null)
  const [lessons, setLessons] = useState<any[]>([])
  const [assessments, setAssessments] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [enrolledStudentIds, setEnrolledStudentIds] = useState<number[]>([])
  const [tab, setTab] = useState<'lessons'|'assessments'|'grades'|'students'>('lessons')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [showLessonModal, setShowLessonModal] = useState(false)
  const [showGradeModal, setShowGradeModal] = useState(false)
  const [showAssessmentModal, setShowAssessmentModal] = useState(false)
  const [showEnrollModal, setShowEnrollModal] = useState(false)
  const [enrollStudentId, setEnrollStudentId] = useState(0)
  const [lessonTitle, setLessonTitle] = useState('')
  const [gradeStudentId, setGradeStudentId] = useState(0)
  const [gradeScore, setGradeScore] = useState('')
  const [gradeRemarks, setGradeRemarks] = useState('')
  const [gradeTerm, setGradeTerm] = useState('')
  // Assessment form
  const [assessTitle, setAssessTitle] = useState('')
  const [assessDesc, setAssessDesc] = useState('')
  const [assessType, setAssessType] = useState('quiz')
  const [assessDueDate, setAssessDueDate] = useState('')
  const [assessTimeLimit, setAssessTimeLimit] = useState(30)
  const [assessOpenTime, setAssessOpenTime] = useState('')
  const [assessCloseTime, setAssessCloseTime] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [saving, setSaving] = useState(false)

  const fetchData = async () => {
    try {
      const [coursesRes, usersRes] = await Promise.all([getCourses(), getUsers()])
      const tc = coursesRes.data.filter((c: any) => c.instructorId === user?.id)
      setCourses(tc)
      setStudents(usersRes.data.filter((u: any) => u.role === 'student'))
      if (tc.length > 0) { setSelectedCourse(tc[0]); await loadCourseData(tc[0].id) }
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  const loadEnrollments = async (courseId: number) => {
    try {
      const res = await getEnrollmentsByCourse(courseId)
      setEnrolledStudentIds(res.data.map((e: { studentId: number }) => Number(e.studentId)))
    } catch (e) {
      console.error(e)
      setEnrolledStudentIds([])
    }
  }

  const loadCourseData = async (id: number) => {
    const [l, a, g] = await Promise.all([getLessonsByCourse(id), getAssessmentsByCourse(id), getGradesByCourse(id)])
    setLessons(l.data); setAssessments(a.data); setGrades(g.data)
    await loadEnrollments(id)
  }

  const enrolledStudents = students.filter(s => enrolledStudentIds.includes(s.id))
  const studentsAvailableToEnroll = students.filter(s => !enrolledStudentIds.includes(s.id))

  const handleEnrollStudent = async () => {
    if (!selectedCourse || !enrollStudentId) return
    setSaving(true)
    try {
      await createEnrollment({
        studentId: enrollStudentId,
        courseId: selectedCourse.id,
        enrolledAt: new Date().toISOString().split('T')[0],
        progress: 0,
        status: 'Active',
        score: 0,
      })
      const newCount = (selectedCourse.students || 0) + 1
      await updateCourse(selectedCourse.id, { students: newCount })
      setCourses(prev => prev.map(c => c.id === selectedCourse.id ? { ...c, students: newCount } : c))
      setSelectedCourse((prev: typeof selectedCourse) => prev ? { ...prev, students: newCount } : prev)
      await loadEnrollments(selectedCourse.id)
      setShowEnrollModal(false)
      setEnrollStudentId(0)
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  useEffect(() => { fetchData() }, [])

  const handlePostLesson = async () => {
    if (!lessonTitle || !selectedCourse) return
    setSaving(true)
    try {
      await createLesson({ courseId: selectedCourse.id, title: lessonTitle, content: '', instructorId: user?.id, createdAt: new Date().toISOString().split('T')[0], fileType: '', fileName: '' })
      setShowLessonModal(false); setLessonTitle(''); loadCourseData(selectedCourse.id)
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handlePostGrade = async () => {
    if (!gradeStudentId || !gradeScore || !selectedCourse) return
    setSaving(true)
    try {
      const isSHS = selectedCourse.level === 'Senior High School'
      await createGrade({ studentId: gradeStudentId, courseId: selectedCourse.id, level: selectedCourse.level, score: Number(gradeScore), remarks: gradeRemarks, instructorId: user?.id, createdAt: new Date().toISOString().split('T')[0], ...(isSHS ? { semester: '1st Semester', term: gradeTerm } : { quarter: gradeTerm }) })
      setShowGradeModal(false); setGradeStudentId(0); setGradeScore(''); setGradeRemarks(''); setGradeTerm('')
      loadCourseData(selectedCourse.id)
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handlePostAssessment = async () => {
    if (!assessTitle || !selectedCourse || questions.length === 0) return
    setSaving(true)
    try {
      const maxScore = questions.reduce((s, q) => s + q.points, 0)
      await createAssessment({ courseId: selectedCourse.id, title: assessTitle, description: assessDesc, instructorId: user?.id, type: assessType, maxScore, dueDate: assessDueDate, timeLimit: assessTimeLimit, openTime: assessOpenTime, closeTime: assessCloseTime, createdAt: new Date().toISOString().split('T')[0], questions })
      setShowAssessmentModal(false); setAssessTitle(''); setAssessDesc(''); setQuestions([]); setAssessTimeLimit(30); setAssessOpenTime(''); setAssessCloseTime('')
      loadCourseData(selectedCourse.id)
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const addQuestion = () => setQuestions([...questions, { id: `q${questions.length + 1}`, type: 'multiple_choice', question: '', options: ['', '', '', ''], correctAnswer: '', points: 10 }])
  const updateQ = (i: number, f: string, v: unknown) => { const u = [...questions]; u[i] = { ...u[i], [f]: v }; setQuestions(u) }
  const removeQ = (i: number) => setQuestions(questions.filter((_, idx) => idx !== i))

  const isSHS = selectedCourse?.level === 'Senior High School'

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Teacher Dashboard" subtitle={selectedCourse?.name || 'Select a subject'} onNotifications={() => setShowNotifs(true)} />

      {courses.length === 0 ? (
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}
        >
          <View style={{ alignItems: 'center', backgroundColor: colors.surface, borderRadius: 20, padding: 32, borderWidth: 1, borderColor: colors.border }}>
            <View style={{ width: 64, height: 64, backgroundColor: colors.primaryLight, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Ionicons name="book-outline" size={32} color={colors.primary} />
            </View>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 8, textAlign: 'center' }}>No Subjects Assigned</Text>
            <Text style={{ fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
              You don't have any subjects assigned to your instructor account yet. Please contact the administration panel to assign subjects to you.
            </Text>
            <TouchableOpacity onPress={() => { setRefreshing(true); fetchData() }} style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 }}>
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>Refresh Dashboard</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <>
          {/* Subject Selector */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 52, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}>
            {courses.map(c => (
              <TouchableOpacity key={c.id} onPress={() => { setSelectedCourse(c); loadCourseData(c.id) }} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: selectedCourse?.id === c.id ? colors.primary : colors.surfaceSecondary }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: selectedCourse?.id === c.id ? '#fff' : colors.textSecondary }}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Tabs */}
          <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            {(['lessons','assessments','grades','students'] as const).map(t => (
              <TouchableOpacity key={t} onPress={() => setTab(t)} style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: tab === t ? colors.primary : 'transparent' }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: tab === t ? colors.primary : colors.textMuted, textTransform: 'capitalize' }}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />} contentContainerStyle={{ padding: 16, gap: 12 }}>
            {/* Lessons Tab */}
            {tab === 'lessons' && (<>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>{lessons.length} lessons</Text>
                <TouchableOpacity onPress={() => setShowLessonModal(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 }}>
                  <Ionicons name="add" size={14} color="#fff" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff' }}>Upload Lesson</Text>
                </TouchableOpacity>
              </View>
              {lessons.map(l => (
                <Card key={l.id}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 36, height: 36, backgroundColor: colors.primaryLight, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="document-text-outline" size={18} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>{l.title}</Text>
                      <Text style={{ fontSize: 11, color: colors.textMuted }}>{l.createdAt} {l.fileName ? `• ${l.fileName}` : ''}</Text>
                    </View>
                    {l.fileType ? <Badge label={l.fileType.toUpperCase()} /> : null}
                  </View>
                </Card>
              ))}
              {lessons.length === 0 && <EmptyState icon="📄" title="No lessons yet" subtitle="Upload your first lesson" />}
            </>)}

            {/* Assessments Tab */}
            {tab === 'assessments' && (<>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12, color: colors.textMuted, fontFamily: fonts.medium }}>{assessments.length} assessments</Text>
                <TouchableOpacity onPress={() => { setAssessTitle(''); setAssessDesc(''); setQuestions([]); setAssessTimeLimit(30); setAssessOpenTime(''); setAssessCloseTime(''); setShowAssessmentModal(true) }} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#2f9e44', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 }}>
                  <Ionicons name="add" size={14} color="#fff" />
                  <Text style={{ fontSize: 12, fontFamily: fonts.bold, color: '#fff' }}>Create Assessment</Text>
                </TouchableOpacity>
              </View>
              {assessments.map(a => (
                <Card key={a.id}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 36, height: 36, backgroundColor: a.type === 'exam' ? '#fff5f5' : '#fff9db', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="clipboard-outline" size={18} color={a.type === 'exam' ? colors.error : colors.warning} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>{a.title}</Text>
                      <Text style={{ fontSize: 11, color: colors.textMuted }}>{a.questions?.length || 0} questions • {a.maxScore} pts • Due: {a.dueDate}</Text>
                      {a.timeLimit > 0 && <Text style={{ fontSize: 10, color: colors.warning }}>⏱ {a.timeLimit} min limit</Text>}
                    </View>
                    <Badge label={a.type} />
                  </View>
                </Card>
              ))}
              {assessments.length === 0 && <EmptyState icon="📝" title="No assessments yet" />}
            </>)}

            {/* Grades Tab */}
            {tab === 'grades' && (<>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>{grades.length} records • {isSHS ? 'Prelim→Finals' : 'Q1→Q4'}</Text>
                <TouchableOpacity onPress={() => setShowGradeModal(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#e67700', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 }}>
                  <Ionicons name="add" size={14} color="#fff" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff' }}>Post Grade</Text>
                </TouchableOpacity>
              </View>
              {grades.map(g => {
                const s = students.find(st => st.id === g.studentId)
                return (
                  <Card key={g.id}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Avatar name={s?.name || '?'} size={32} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{s?.name || `#${g.studentId}`}</Text>
                        <Text style={{ fontSize: 11, color: colors.textMuted }}>{isSHS ? `${g.semester} – ${g.term}` : g.quarter}</Text>
                      </View>
                      <Text style={{ fontSize: 22, fontWeight: '800', color: g.score >= 75 ? colors.success : colors.error }}>{g.score}</Text>
                    </View>
                  </Card>
                )
              })}
              {grades.length === 0 && <EmptyState icon="🏆" title="No grades posted" />}
            </>)}

            {/* Students Tab */}
            {tab === 'students' && (<>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>{enrolledStudents.length} enrolled</Text>
                <TouchableOpacity onPress={() => { setEnrollStudentId(0); setShowEnrollModal(true) }} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 }}>
                  <Ionicons name="add" size={14} color="#fff" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#fff' }}>Enroll Student</Text>
                </TouchableOpacity>
              </View>
              {enrolledStudents.map(st => (
              <Card key={st.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar name={st.name} size={36} color={st.flagged ? '#fff5f5' : undefined} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{st.name}</Text>
                    <Text style={{ fontSize: 11, color: colors.textMuted }}>{st.studentId}</Text>
                    {!!st.flagged && <Text style={{ fontSize: 10, color: colors.error, fontWeight: '700' }}>⚠️ FLAGGED</Text>}
                  </View>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    {st.tags?.slice(0, 2).map((t: string) => <Badge key={t} label={t} />)}
                  </View>
                </View>
              </Card>
            ))}
              {enrolledStudents.length === 0 && <EmptyState icon="👥" title="No enrolled students" subtitle="Tap Enroll Student to add one" />}
            </>)}
          </ScrollView>
        </>
      )}

      {/* Lesson Modal */}
      <Modal visible={showLessonModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowLessonModal(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Upload Lesson</Text>
            <TouchableOpacity onPress={() => setShowLessonModal(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <Input label="Lesson Title" value={lessonTitle} onChangeText={setLessonTitle} placeholder="e.g. Chapter 3: React Hooks" />
          <View style={{ marginTop: 16, padding: 20, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.border, borderRadius: 12, alignItems: 'center', marginBottom: 20 }}>
            <Ionicons name="cloud-upload-outline" size={32} color={colors.textMuted} />
            <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 8 }}>File upload available on device</Text>
            <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 4 }}>PDF, DOCX, PPTX, Images, Video</Text>
          </View>
          <Button title="Upload Lesson" onPress={handlePostLesson} loading={saving} disabled={!lessonTitle} />
        </View>
      </Modal>

      {/* Grade Modal */}
      <Modal visible={showGradeModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowGradeModal(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Post Grade</Text>
            <TouchableOpacity onPress={() => setShowGradeModal(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6 }}>Student</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }} contentContainerStyle={{ gap: 8 }}>
            {enrolledStudents.map(s => (
              <TouchableOpacity key={s.id} onPress={() => setGradeStudentId(s.id)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: gradeStudentId === s.id ? colors.primary : colors.surfaceSecondary }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: gradeStudentId === s.id ? '#fff' : colors.textSecondary }}>{s.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Input label={isSHS ? 'Term (Prelim/Midterm/Semis/Finals)' : 'Quarter (1st/2nd/3rd/4th)'} value={gradeTerm} onChangeText={setGradeTerm} placeholder={isSHS ? 'e.g. Prelim' : 'e.g. 1st Quarter'} />
          <View style={{ marginTop: 12 }}>
            <Input label="Score" value={gradeScore} onChangeText={setGradeScore} placeholder="e.g. 85" keyboardType="numeric" />
          </View>
          <View style={{ marginTop: 12, marginBottom: 20 }}>
            <Input label="Remarks (optional)" value={gradeRemarks} onChangeText={setGradeRemarks} placeholder="Optional remarks" />
          </View>
          <Button title="Post Grade" onPress={handlePostGrade} loading={saving} disabled={!gradeStudentId || !gradeScore} />
        </View>
      </Modal>

      {/* Assessment Modal */}
      <Modal visible={showAssessmentModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAssessmentModal(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 24, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{ fontSize: 18, fontFamily: fonts.extrabold, color: colors.text }}>Create Assessment</Text>
            <TouchableOpacity onPress={() => setShowAssessmentModal(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
            {/* Type selector */}
            <View>
              <Text style={{ fontSize: 12, fontFamily: fonts.semibold, color: colors.textSecondary, marginBottom: 8 }}>Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {['quiz','exam','assignment','activity'].map(t => (
                  <TouchableOpacity key={t} onPress={() => setAssessType(t)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: assessType === t ? colors.primary : colors.surfaceSecondary }}>
                    <Text style={{ fontSize: 12, fontFamily: fonts.bold, color: assessType === t ? '#fff' : colors.textSecondary, textTransform: 'capitalize' }}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <Input label="Title" value={assessTitle} onChangeText={setAssessTitle} placeholder="Assessment title" />
            <Input label="Instructions" value={assessDesc} onChangeText={setAssessDesc} placeholder="Instructions for students..." />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Input label="Due Date" value={assessDueDate} onChangeText={setAssessDueDate} placeholder="YYYY-MM-DD" /></View>
              <View style={{ flex: 1 }}><Input label="Time Limit (min)" value={String(assessTimeLimit)} onChangeText={t => setAssessTimeLimit(Number(t))} keyboardType="numeric" placeholder="0 = unlimited" /></View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Input label="Opens At" value={assessOpenTime} onChangeText={setAssessOpenTime} placeholder="Optional" /></View>
              <View style={{ flex: 1 }}><Input label="Closes At" value={assessCloseTime} onChangeText={setAssessCloseTime} placeholder="Optional" /></View>
            </View>

            {/* Questions */}
            <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ fontSize: 14, fontFamily: fonts.bold, color: colors.text }}>Questions ({questions.length})</Text>
                <TouchableOpacity onPress={addQuestion} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primaryLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 }}>
                  <Ionicons name="add" size={14} color={colors.primary} />
                  <Text style={{ fontSize: 12, fontFamily: fonts.bold, color: colors.primary }}>Add</Text>
                </TouchableOpacity>
              </View>
              {questions.map((q, i) => (
                <View key={i} style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: colors.border }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Text style={{ fontSize: 11, fontFamily: fonts.bold, color: colors.textMuted }}>Q{i + 1}</Text>
                    <TouchableOpacity onPress={() => removeQ(i)}><Text style={{ fontSize: 11, color: colors.error, fontFamily: fonts.bold }}>Remove</Text></TouchableOpacity>
                  </View>
                  {/* Type + Points row */}
                  <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                      {(['multiple_choice','identification','select_multiple'] as const).map(t => (
                        <TouchableOpacity key={t} onPress={() => updateQ(i, 'type', t)} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: q.type === t ? colors.primary : colors.surface, borderWidth: 1, borderColor: q.type === t ? colors.primary : colors.border }}>
                          <Text style={{ fontSize: 10, fontFamily: fonts.bold, color: q.type === t ? '#fff' : colors.textSecondary }}>{t.replace('_', ' ')}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                    <TextInput value={String(q.points)} onChangeText={v => updateQ(i, 'points', Number(v))} keyboardType="numeric" style={{ width: 44, backgroundColor: colors.surface, borderRadius: 8, borderWidth: 1, borderColor: colors.border, textAlign: 'center', fontSize: 12, color: colors.text, fontFamily: fonts.bold, paddingVertical: 4 }} />
                  </View>
                  <TextInput value={q.question} onChangeText={v => updateQ(i, 'question', v)} placeholder="Question text..." placeholderTextColor={colors.textMuted} style={{ backgroundColor: colors.surface, borderRadius: 8, borderWidth: 1, borderColor: colors.border, padding: 10, fontSize: 13, color: colors.text, fontFamily: fonts.regular, marginBottom: 8 }} />
                  {(q.type === 'multiple_choice' || q.type === 'select_multiple') && (
                    <View style={{ gap: 4, marginBottom: 6 }}>
                      {(q.options || ['','','','']).map((opt, oi) => (
                        <TextInput key={oi} value={opt} onChangeText={v => { const opts = [...(q.options || [])]; opts[oi] = v; updateQ(i, 'options', opts) }} placeholder={`Option ${oi + 1}`} placeholderTextColor={colors.textMuted} style={{ backgroundColor: colors.surface, borderRadius: 8, borderWidth: 1, borderColor: colors.border, padding: 8, fontSize: 12, color: colors.text, fontFamily: fonts.regular }} />
                      ))}
                    </View>
                  )}
                  {q.type === 'multiple_choice' && <TextInput value={q.correctAnswer || ''} onChangeText={v => updateQ(i, 'correctAnswer', v)} placeholder="Correct answer" placeholderTextColor={colors.textMuted} style={{ backgroundColor: '#E8F9DF', borderRadius: 8, borderWidth: 1, borderColor: colors.primary, padding: 8, fontSize: 12, color: colors.text, fontFamily: fonts.semibold }} />}
                  {q.type === 'select_multiple' && <TextInput value={(q.correctAnswers || []).join(', ')} onChangeText={v => updateQ(i, 'correctAnswers', v.split(',').map(s => s.trim()))} placeholder="Correct answers (comma separated)" placeholderTextColor={colors.textMuted} style={{ backgroundColor: '#E8F9DF', borderRadius: 8, borderWidth: 1, borderColor: colors.primary, padding: 8, fontSize: 12, color: colors.text, fontFamily: fonts.semibold }} />}
                  {q.type === 'identification' && <TextInput value={q.correctAnswer || ''} onChangeText={v => updateQ(i, 'correctAnswer', v)} placeholder="Correct answer" placeholderTextColor={colors.textMuted} style={{ backgroundColor: '#E8F9DF', borderRadius: 8, borderWidth: 1, borderColor: colors.primary, padding: 8, fontSize: 12, color: colors.text, fontFamily: fonts.semibold }} />}
                </View>
              ))}
              {questions.length === 0 && <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center', paddingVertical: 16, fontFamily: fonts.regular }}>No questions yet. Tap "Add" to create one.</Text>}
            </View>
            <Button title="Post Assessment" onPress={handlePostAssessment} loading={saving} disabled={!assessTitle || questions.length === 0} />
          </ScrollView>
        </View>
      </Modal>

      {/* Enroll Modal */}
      <Modal visible={showEnrollModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowEnrollModal(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Enroll Student</Text>
            <TouchableOpacity onPress={() => setShowEnrollModal(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 }}>Select student</Text>
          <ScrollView style={{ maxHeight: 320, marginBottom: 20 }} contentContainerStyle={{ gap: 8 }}>
            {studentsAvailableToEnroll.map(s => (
              <TouchableOpacity key={s.id} onPress={() => setEnrollStudentId(s.id)} style={{ padding: 12, borderRadius: 12, borderWidth: 1, borderColor: enrollStudentId === s.id ? colors.primary : colors.border, backgroundColor: enrollStudentId === s.id ? colors.primaryLight : colors.surface }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{s.name}</Text>
                <Text style={{ fontSize: 11, color: colors.textMuted }}>{s.studentId}</Text>
              </TouchableOpacity>
            ))}
            {studentsAvailableToEnroll.length === 0 && <Text style={{ fontSize: 13, color: colors.textMuted, textAlign: 'center', padding: 16 }}>All students are already enrolled.</Text>}
          </ScrollView>
          <Button title="Enroll" onPress={handleEnrollStudent} loading={saving} disabled={!enrollStudentId} />
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal visible={showNotifs} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNotifs(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 24, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Notifications</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {unreadCount > 0 && <TouchableOpacity onPress={markAllRead}><Text style={{ fontSize: 12, color: colors.primary, fontWeight: '600' }}>Mark all read</Text></TouchableOpacity>}
              <TouchableOpacity onPress={() => setShowNotifs(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
            </View>
          </View>
          <FlatList data={notifications} keyExtractor={i => String(i.id)} contentContainerStyle={{ padding: 16, gap: 8 }}
            ListEmptyComponent={<EmptyState icon="🔔" title="No notifications" />}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => markRead(item.id)} style={{ backgroundColor: item.isRead ? colors.surface : colors.primaryLight, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 4 }}>{item.title}</Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>{item.message}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  )
}
