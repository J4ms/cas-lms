import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Modal, FlatList } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, Avatar, SectionHeader, ProgressBar, EmptyState } from '../../components/ui'
import { getUsers, getCourses, getEnrollments, getGrades } from '../../services/api'

export default function AdminDashboardScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)

  const fetchData = async () => {
    try {
      const [usersRes, coursesRes, enrollRes, gradesRes] = await Promise.all([getUsers(), getCourses(), getEnrollments(), getGrades()])
      const users = usersRes.data
      setData({
        totalStudents: users.filter((u: any) => u.role === 'student').length,
        totalTeachers: users.filter((u: any) => u.role === 'teacher').length,
        totalCourses: coursesRes.data.length,
        totalEnrollments: enrollRes.data.length,
        flaggedStudents: users.filter((u: any) => u.flagged),
        recentEnrollments: enrollRes.data.slice(0, 5),
        courses: coursesRes.data.slice(0, 5),
        students: users.filter((u: any) => u.role === 'student'),
        grades: gradesRes.data,
        avgScore: gradesRes.data.length > 0 ? Math.round(gradesRes.data.reduce((s: number, g: any) => s + g.score, 0) / gradesRes.data.length) : 0,
      })
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const stats = data ? [
    { label: 'Students', value: data.totalStudents, icon: 'people-outline', color: '#1971c2', bg: '#e7f5ff' },
    { label: 'Teachers', value: data.totalTeachers, icon: 'person-outline', color: '#2f9e44', bg: '#ebfbee' },
    { label: 'Subjects', value: data.totalCourses, icon: 'book-outline', color: '#6741d9', bg: '#f3f0ff' },
    { label: 'Enrollments', value: data.totalEnrollments, icon: 'clipboard-outline', color: '#e67700', bg: '#fff9db' },
  ] : []

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Admin Dashboard" subtitle={`Welcome back, ${user?.name.split(' ')[0]}`} onNotifications={() => setShowNotifs(true)} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 16 }}
      >
        {/* Stats Grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {stats.map(s => (
            <View key={s.label} style={{ flex: 1, minWidth: '45%', backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14 }}>
              <View style={{ width: 36, height: 36, backgroundColor: s.bg, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                <Ionicons name={s.icon as any} size={18} color={s.color} />
              </View>
              <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{s.value}</Text>
              <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2, textTransform: 'uppercase', fontWeight: '600', letterSpacing: 0.5 }}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Flagged Students */}
        {data?.flaggedStudents?.length > 0 && (
          <Card>
            <SectionHeader title="⚠️ Flagged Students" />
            {data.flaggedStudents.map((s: any) => (
              <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <Avatar name={s.name} size={32} color="#fff5f5" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{s.name}</Text>
                  <Text style={{ fontSize: 11, color: colors.error }}>{s.flagReason}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {s.tags?.slice(0, 2).map((t: string) => <Badge key={t} label={t} />)}
                </View>
              </View>
            ))}
          </Card>
        )}

        {/* Recent Enrollments */}
        <Card>
          <SectionHeader title="Recent Enrollments" />
          {data?.recentEnrollments?.map((e: any) => {
            const student = data?.students?.find((s: any) => s.id === e.studentId)
            const course = data?.courses?.find((c: any) => c.id === e.courseId)
            return (
              <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <Avatar name={student?.name || '?'} size={32} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{student?.name || 'Unknown'}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{course?.name || 'Unknown'}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Badge label={e.status} />
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>{e.progress}%</Text>
                </View>
              </View>
            )
          })}
          {!data?.recentEnrollments?.length && <EmptyState icon="📋" title="No enrollments yet" />}
        </Card>

        {/* Grade Overview */}
        <Card>
          <SectionHeader title="Grade Overview" />
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            {[
              { label: 'Total Records', value: data?.grades?.length || 0, color: colors.text },
              { label: 'Average Score', value: data?.avgScore || 0, color: colors.primary },
              { label: 'Passing (≥75)', value: data?.grades?.filter((g: any) => g.score >= 75).length || 0, color: colors.success },
              { label: 'Failing (<75)', value: data?.grades?.filter((g: any) => g.score < 75).length || 0, color: colors.error },
            ].map(item => (
              <View key={item.label} style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 22, fontWeight: '800', color: item.color }}>{item.value}</Text>
                <Text style={{ fontSize: 9, color: colors.textMuted, textAlign: 'center', marginTop: 2 }}>{item.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Courses */}
        <Card>
          <SectionHeader title="Subjects" />
          {data?.courses?.map((c: any) => (
            <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <View style={{ width: 36, height: 36, backgroundColor: colors.primaryLight, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="book-outline" size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{c.name}</Text>
                <Text style={{ fontSize: 11, color: colors.textMuted }}>{c.gradeLevel} {c.strand ? `• ${c.strand}` : ''}</Text>
              </View>
              <Text style={{ fontSize: 11, color: colors.textMuted }}>{c.students} students</Text>
            </View>
          ))}
        </Card>
      </ScrollView>

      {/* Notifications Modal */}
      <Modal visible={showNotifs} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNotifs(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 24, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Notifications {unreadCount > 0 && `(${unreadCount})`}</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {unreadCount > 0 && <TouchableOpacity onPress={markAllRead}><Text style={{ fontSize: 12, color: colors.primary, fontWeight: '600' }}>Mark all read</Text></TouchableOpacity>}
              <TouchableOpacity onPress={() => setShowNotifs(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
            </View>
          </View>
          <FlatList
            data={notifications}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={{ padding: 16, gap: 8 }}
            ListEmptyComponent={<EmptyState icon="🔔" title="No notifications" />}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => markRead(item.id)} style={{ backgroundColor: item.isRead ? colors.surface : colors.primaryLight, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text, flex: 1 }}>{item.title}</Text>
                  {!item.isRead && <View style={{ width: 8, height: 8, backgroundColor: colors.primary, borderRadius: 4, marginTop: 3 }} />}
                </View>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>{item.message}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  )
}
