import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, RefreshControl, Modal, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, EmptyState, Avatar, scoreColor } from '../../components/ui'
import { getGrades, getGradesByStudent, getCourses, getUsers } from '../../services/api'

export default function GradesScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [grades, setGrades] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const isStudent = user?.role === 'student'

  const fetchData = async () => {
    try {
      const [coursesRes, usersRes] = await Promise.all([getCourses(), getUsers()])
      setCourses(coursesRes.data)
      setStudents(usersRes.data.filter((u: any) => u.role === 'student'))
      const gradesRes = isStudent && user ? await getGradesByStudent(user.id) : await getGrades()
      setGrades(gradesRes.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const grouped = grades.reduce((acc: any, g: any) => {
    if (!acc[g.courseId]) acc[g.courseId] = []
    acc[g.courseId].push(g)
    return acc
  }, {})

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={isStudent ? 'My Grades' : 'Grade Records'} />
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />} contentContainerStyle={{ padding: 16, gap: 14 }}>
        {Object.keys(grouped).length === 0 && <EmptyState icon="🏆" title="No grades yet" subtitle="Grades will appear here once posted" />}
        {Object.entries(grouped).map(([courseIdStr, courseGrades]: any) => {
          const course = courses.find(c => c.id === Number(courseIdStr))
          const isSHS = course?.level === 'Senior High School'
          const avg = Math.round(courseGrades.reduce((s: number, g: any) => s + g.score, 0) / courseGrades.length)
          return (
            <Card key={courseIdStr}>
              <View style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: 14, fontWeight: '800', color: colors.text }}>{course?.name || 'Unknown Subject'}</Text>
                <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
                  {course?.gradeLevel} {course?.strand ? `• ${course.strand}` : ''} • {isSHS ? 'Semester System' : 'Quarterly System'}
                </Text>
              </View>
              {courseGrades.map((g: any) => {
                const student = students.find(s => s.id === g.studentId)
                return (
                  <View key={g.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
                    {!isStudent && <Avatar name={student?.name || '?'} size={28} />}
                    <View style={{ flex: 1, marginLeft: !isStudent ? 10 : 0 }}>
                      {!isStudent && <Text style={{ fontSize: 12, fontWeight: '600', color: colors.text }}>{student?.name || `#${g.studentId}`}</Text>}
                      <Text style={{ fontSize: 11, color: colors.textMuted }}>{isSHS ? `${g.semester} – ${g.term}` : g.quarter}</Text>
                      {g.remarks ? <Text style={{ fontSize: 10, color: colors.textMuted, fontStyle: 'italic' }}>{g.remarks}</Text> : null}
                    </View>
                    <Text style={{ fontSize: 22, fontWeight: '800', color: scoreColor(g.score) }}>{g.score}</Text>
                  </View>
                )
              })}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
                <Text style={{ fontSize: 12, color: colors.textMuted, fontWeight: '600' }}>Average</Text>
                <Text style={{ fontSize: 20, fontWeight: '800', color: scoreColor(avg) }}>{avg}</Text>
              </View>
            </Card>
          )
        })}
      </ScrollView>
    </View>
  )
}
