import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Modal, FlatList, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, EmptyState, Button, Input, ProgressBar, fonts } from '../../components/ui'
import { getEnrollments, getCourses, getCourseByJoinCode, createEnrollment, getLessonsByCourse } from '../../services/api'

export default function MyCoursesScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const { addNotification } = useNotifications()
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showJoin, setShowJoin] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [joinError, setJoinError] = useState('')
  const [joinSuccess, setJoinSuccess] = useState('')
  const [joining, setJoining] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<any>(null)
  const [lessons, setLessons] = useState<any[]>([])
  const [loadingLessons, setLoadingLessons] = useState(false)
  const [expandedLesson, setExpandedLesson] = useState<number|null>(null)

  const fetchData = async () => {
    if (!user) return
    try {
      const [enrollRes, coursesRes] = await Promise.all([getEnrollments(), getCourses()])
      const mine = enrollRes.data.filter((e: any) => e.studentId === user.id)
      setEnrollments(mine.map((e: any) => ({ ...e, course: coursesRes.data.find((c: any) => c.id === e.courseId) })))
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const openCourse = async (enrollment: any) => {
    setSelectedCourse(enrollment)
    setLoadingLessons(true)
    try { const res = await getLessonsByCourse(enrollment.courseId); setLessons(res.data) }
    catch (e) { console.error(e) } finally { setLoadingLessons(false) }
  }

  const handleJoin = async () => {
    if (!joinCode.trim() || !user) return
    setJoinError(''); setJoinSuccess(''); setJoining(true)
    try {
      const res = await getCourseByJoinCode(joinCode.trim().toUpperCase())
      if (res.data.length === 0) { setJoinError('Invalid code. No subject found.'); setJoining(false); return }
      const course = res.data[0]
      if (enrollments.find(e => e.courseId === course.id)) { setJoinError('Already enrolled in this subject.'); setJoining(false); return }
      await createEnrollment({ studentId: user.id, courseId: course.id, enrolledAt: new Date().toISOString().split('T')[0], progress: 0, status: 'Active', score: 0 })
      setJoinSuccess(`Joined "${course.name}" successfully!`)
      setJoinCode('')
      await addNotification({ title: 'Subject Joined', message: `You joined ${course.name}`, type: 'enrollment' })
      fetchData()
    } catch { setJoinError('Failed to join. Try again.') }
    finally { setJoining(false) }
  }

  if (selectedCourse) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ backgroundColor: colors.surface, paddingTop: 52, paddingBottom: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity onPress={() => setSelectedCourse(null)}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{selectedCourse.course?.name}</Text>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>{selectedCourse.course?.gradeLevel} {selectedCourse.course?.strand ? `• ${selectedCourse.course.strand}` : ''}</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textSecondary, marginBottom: 4 }}>LESSONS ({lessons.length})</Text>
          {loadingLessons && <Text style={{ color: colors.textMuted, textAlign: 'center', padding: 20 }}>Loading lessons...</Text>}
          {lessons.map(lesson => (
            <Card key={lesson.id}>
              <TouchableOpacity onPress={() => setExpandedLesson(expandedLesson === lesson.id ? null : lesson.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 36, height: 36, backgroundColor: colors.primaryLight, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="document-text-outline" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>{lesson.title}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{lesson.createdAt}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {lesson.fileType ? <View style={{ backgroundColor: '#e7f5ff', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><Text style={{ fontSize: 9, fontWeight: '800', color: '#1971c2' }}>{lesson.fileType.toUpperCase()}</Text></View> : null}
                  <Ionicons name={expandedLesson === lesson.id ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textMuted} />
                </View>
              </TouchableOpacity>
              {expandedLesson === lesson.id && (
                <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                  {/* Lesson content text */}
                  {lesson.content ? (
                    <Text style={{ fontSize: 13, fontFamily: fonts.regular, color: colors.textSecondary, lineHeight: 20, marginBottom: lesson.fileName ? 12 : 0 }}>
                      {lesson.content}
                    </Text>
                  ) : null}
                  {/* Attached file */}
                  {lesson.fileName && (
                    <View style={{ backgroundColor: colors.primaryLight, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ width: 38, height: 38, backgroundColor: colors.surface, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
                        <Ionicons name="document-attach-outline" size={20} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 13, fontFamily: fonts.semibold, color: colors.text }}>{lesson.fileName}</Text>
                        <Text style={{ fontSize: 10, fontFamily: fonts.regular, color: colors.textMuted, textTransform: 'uppercase', marginTop: 1 }}>
                          {lesson.fileType} file · {lesson.createdAt}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => Alert.alert('Download', `"${lesson.fileName}" would download here in production.`)}
                        style={{ backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
                        <Text style={{ fontSize: 12, fontFamily: fonts.bold, color: '#fff' }}>Download</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {!lesson.content && !lesson.fileName && (
                    <Text style={{ fontSize: 12, fontFamily: fonts.regular, color: colors.textMuted, fontStyle: 'italic' }}>
                      No content or file attached.
                    </Text>
                  )}
                </View>
              )}
            </Card>
          ))}
          {!loadingLessons && lessons.length === 0 && <EmptyState icon="📄" title="No lessons yet" subtitle="Your teacher hasn't posted any lessons" />}
        </ScrollView>
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="My Subjects" />
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <TouchableOpacity onPress={() => { setJoinCode(''); setJoinError(''); setJoinSuccess(''); setShowJoin(true) }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 13 }}>
          <Ionicons name="key-outline" size={18} color="#fff" />
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#fff' }}>Join with Class Code</Text>
        </TouchableOpacity>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />} contentContainerStyle={{ padding: 16, gap: 12 }}>
        {enrollments.map(e => (
          <TouchableOpacity key={e.id} onPress={() => openCourse(e)}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <View style={{ width: 44, height: 44, backgroundColor: e.status === 'Completed' ? '#ebfbee' : colors.primaryLight, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="book-outline" size={20} color={e.status === 'Completed' ? '#2f9e44' : colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>{e.course?.name}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{e.course?.gradeLevel} {e.course?.strand ? `• ${e.course.strand}` : ''}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Badge label={e.status} />
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1 }}><ProgressBar value={e.progress} color={e.status === 'Completed' ? '#2f9e44' : colors.primary} /></View>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary }}>{e.progress}%</Text>
              </View>
              <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 6 }}>Tap to view lessons →</Text>
            </Card>
          </TouchableOpacity>
        ))}
        {enrollments.length === 0 && <EmptyState icon="🔑" title="No subjects yet" subtitle="Ask your teacher for a join code to enroll" />}
      </ScrollView>

      <Modal visible={showJoin} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowJoin(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Join a Subject</Text>
            <TouchableOpacity onPress={() => setShowJoin(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 20 }}>Enter the class code provided by your teacher.</Text>
          {joinError ? <View style={{ backgroundColor: '#fff5f5', borderRadius: 10, padding: 12, marginBottom: 12 }}><Text style={{ color: '#e03131', fontSize: 13 }}>{joinError}</Text></View> : null}
          {joinSuccess ? <View style={{ backgroundColor: '#ebfbee', borderRadius: 10, padding: 12, marginBottom: 12 }}><Text style={{ color: '#2f9e44', fontSize: 13 }}>{joinSuccess}</Text></View> : null}
          <View style={{ marginBottom: 20 }}>
            <Input value={joinCode} onChangeText={t => setJoinCode(t.toUpperCase())} placeholder="e.g. WEB-2026A" autoCapitalize="characters" style={{ textAlign: 'center', fontSize: 18, fontWeight: '800', letterSpacing: 4 }} />
          </View>
          <Button title="Join Subject" onPress={handleJoin} loading={joining} disabled={!joinCode.trim()} />
        </View>
      </Modal>
    </View>
  )
}
