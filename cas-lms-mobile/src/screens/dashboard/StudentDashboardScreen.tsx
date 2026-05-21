import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, RefreshControl, Modal, FlatList, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, Avatar, SectionHeader, EmptyState, ProgressBar, scoreColor } from '../../components/ui'
import { getEnrollments, getCourses, getUserById, getGradesByStudent } from '../../services/api'

const tagColors: Record<string, string> = {
  'PASSED': '#2f9e44', 'FAILED': '#e03131', 'INC': '#e67700',
  'NO EXAM': '#e03131', 'NOT PAID': '#e67700', 'DROPPED': '#6c757d',
  'SCHOLAR': '#1971c2', "DEAN'S LIST": '#6741d9',
}

export default function StudentDashboardScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [userTags, setUserTags] = useState<string[]>([])
  const [isFlagged, setIsFlagged] = useState(false)
  const [flagReason, setFlagReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)

  const fetchData = async () => {
    if (!user) return
    try {
      const [enrollRes, coursesRes, userRes, gradesRes] = await Promise.all([
        getEnrollments(), getCourses(), getUserById(user.id), getGradesByStudent(user.id)
      ])
      setCourses(coursesRes.data)
      setGrades(gradesRes.data)
      setUserTags(userRes.data.tags || [])
      setIsFlagged(userRes.data.flagged || false)
      setFlagReason(userRes.data.flagReason || '')
      const myEnrollments = enrollRes.data.filter((e: any) => e.studentId === user.id)
      setEnrollments(myEnrollments.map((e: any) => ({ ...e, course: coursesRes.data.find((c: any) => c.id === e.courseId) })))
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const avgScore = enrollments.length > 0 ? Math.round(enrollments.reduce((s, e) => s + e.score, 0) / enrollments.length) : 0
  const completedCount = enrollments.filter(e => e.status === 'Completed').length

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="My Dashboard" subtitle={`Welcome, ${user?.name.split(' ')[0]}`} onNotifications={() => setShowNotifs(true)} />

      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />} contentContainerStyle={{ padding: 16, gap: 16 }}>

        {/* Flagged Warning */}
        {isFlagged && (
          <View style={{ backgroundColor: '#fff5f5', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#ffc9c9', flexDirection: 'row', gap: 10 }}>
            <Ionicons name="warning-outline" size={20} color={colors.error} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.error }}>Account Flagged</Text>
              <Text style={{ fontSize: 12, color: colors.error, marginTop: 2 }}>{flagReason}</Text>
            </View>
          </View>
        )}

        {/* Profile Card */}
        <Card>
          <View style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Avatar name={user?.name || ''} size={64} />
            <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text, marginTop: 10 }}>{user?.name}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>{user?.studentId || 'Student'}</Text>
            {userTags.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, justifyContent: 'center' }}>
                {userTags.map(tag => (
                  <View key={tag} style={{ backgroundColor: tagColors[tag] ? tagColors[tag] + '20' : colors.surfaceSecondary, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: tagColors[tag] || colors.textSecondary }}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
            {[{ label: 'Subjects', value: enrollments.length }, { label: 'Completed', value: completedCount }, { label: 'Avg Score', value: avgScore }].map(s => (
              <View key={s.label} style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 20, fontWeight: '800', color: colors.primary }}>{s.value}</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* My Courses */}
        <Card>
          <SectionHeader title="My Subjects" action="View All" />
          {enrollments.map(e => (
            <View key={e.id} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <View style={{ width: 36, height: 36, backgroundColor: e.status === 'Completed' ? '#ebfbee' : colors.primaryLight, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="book-outline" size={16} color={e.status === 'Completed' ? colors.success : colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{e.course?.name}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{e.course?.gradeLevel} {e.course?.strand ? `• ${e.course.strand}` : ''}</Text>
                </View>
                <Badge label={e.status} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1 }}><ProgressBar value={e.progress} color={e.status === 'Completed' ? colors.success : colors.primary} /></View>
                <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textSecondary, width: 32 }}>{e.progress}%</Text>
              </View>
            </View>
          ))}
          {enrollments.length === 0 && <EmptyState icon="📚" title="No subjects yet" subtitle="Join a subject using a class code" />}
        </Card>

        {/* Recent Grades */}
        <Card>
          <SectionHeader title="Recent Grades" />
          {grades.slice(0, 4).map(g => {
            const course = courses.find(c => c.id === g.courseId)
            const isSHS = g.level === 'Senior High School'
            return (
              <View key={g.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{course?.name || 'Unknown'}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{isSHS ? `${g.semester} – ${g.term}` : g.quarter}</Text>
                </View>
                <Text style={{ fontSize: 22, fontWeight: '800', color: scoreColor(g.score) }}>{g.score}</Text>
              </View>
            )
          })}
          {grades.length === 0 && <EmptyState icon="🏆" title="No grades yet" />}
        </Card>
      </ScrollView>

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
