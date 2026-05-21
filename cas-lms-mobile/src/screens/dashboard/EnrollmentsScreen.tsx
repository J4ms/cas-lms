import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Modal, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, Avatar, EmptyState, Button, Input, ProgressBar } from '../../components/ui'
import { getEnrollments, getUsers, getCourses, createEnrollment, updateEnrollment, deleteEnrollment } from '../../services/api'

export default function EnrollmentsScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [statusFilter, setStatusFilter] = useState('All')
  const [showCreate, setShowCreate] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const [formStudentId, setFormStudentId] = useState(0)
  const [formCourseId, setFormCourseId] = useState(0)
  const [formStatus, setFormStatus] = useState('Active')
  const [formProgress, setFormProgress] = useState('')
  const [formScore, setFormScore] = useState('')
  const [saving, setSaving] = useState(false)
  const canManage = user?.role === 'admin' || user?.role === 'teacher'

  const fetchData = async () => {
    try {
      const [enrollRes, usersRes, coursesRes] = await Promise.all([getEnrollments(), getUsers(), getCourses()])
      setEnrollments(enrollRes.data); setUsers(usersRes.data); setCourses(coursesRes.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const handleCreate = async () => {
    if (!formStudentId || !formCourseId) return
    setSaving(true)
    try {
      await createEnrollment({ studentId: formStudentId, courseId: formCourseId, enrolledAt: new Date().toISOString().split('T')[0], progress: 0, status: 'Active', score: 0 })
      setShowCreate(false); setFormStudentId(0); setFormCourseId(0); fetchData()
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handleEdit = async () => {
    if (!selected) return
    setSaving(true)
    try {
      await updateEnrollment(selected.id, { status: formStatus, progress: Number(formProgress), score: Number(formScore) })
      setShowEdit(false); fetchData()
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handleDelete = (id: number) => {
    Alert.alert('Remove Enrollment', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => { await deleteEnrollment(id); fetchData() } }
    ])
  }

  const students = users.filter(u => u.role === 'student')
  const filtered = enrollments.filter(e => statusFilter === 'All' || e.status === statusFilter)

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Enrollments" />
      <View style={{ padding: 16, paddingBottom: 8, gap: 10 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {['All','Active','Completed','Dropped'].map(s => (
            <TouchableOpacity key={s} onPress={() => setStatusFilter(s)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: statusFilter === s ? colors.primary : colors.surfaceSecondary }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: statusFilter === s ? '#fff' : colors.textSecondary }}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {canManage && (
          <TouchableOpacity onPress={() => setShowCreate(true)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 11 }}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>New Enrollment</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 8 }}>
        {filtered.map(e => {
          const student = users.find(u => u.id === e.studentId)
          const course = courses.find(c => c.id === e.courseId)
          return (
            <Card key={e.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Avatar name={student?.name || '?'} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text }}>{student?.name || 'Unknown'}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{course?.name || 'Unknown'}</Text>
                  <Text style={{ fontSize: 10, color: colors.textMuted }}>{e.enrolledAt}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Badge label={e.status} />
                  {canManage && (
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity onPress={() => { setSelected(e); setFormStatus(e.status); setFormProgress(String(e.progress)); setFormScore(String(e.score)); setShowEdit(true) }}>
                        <Text style={{ fontSize: 11, color: colors.primary, fontWeight: '600' }}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDelete(e.id)}>
                        <Text style={{ fontSize: 11, color: colors.error, fontWeight: '600' }}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1 }}><ProgressBar value={e.progress} /></View>
                <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textSecondary }}>{e.progress}%</Text>
              </View>
            </Card>
          )
        })}
        {filtered.length === 0 && <EmptyState icon="📋" title="No enrollments found" />}
      </ScrollView>

      {/* Create Modal */}
      <Modal visible={showCreate} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowCreate(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>New Enrollment</Text>
            <TouchableOpacity onPress={() => setShowCreate(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 }}>Select Student</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }} contentContainerStyle={{ gap: 8 }}>
            {students.map(s => (
              <TouchableOpacity key={s.id} onPress={() => setFormStudentId(s.id)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: formStudentId === s.id ? colors.primary : colors.surfaceSecondary }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: formStudentId === s.id ? '#fff' : colors.textSecondary }}>{s.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 }}>Select Subject</Text>
          <ScrollView style={{ maxHeight: 200, marginBottom: 20 }}>
            {courses.map(c => (
              <TouchableOpacity key={c.id} onPress={() => setFormCourseId(c.id)} style={{ paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, backgroundColor: formCourseId === c.id ? colors.primaryLight : 'transparent', marginBottom: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: formCourseId === c.id ? colors.primary : colors.text }}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Button title="Enroll Student" onPress={handleCreate} loading={saving} disabled={!formStudentId || !formCourseId} />
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal visible={showEdit} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowEdit(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Edit Enrollment</Text>
            <TouchableOpacity onPress={() => setShowEdit(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 }}>Status</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {['Active','Completed','Dropped'].map(s => (
              <TouchableOpacity key={s} onPress={() => setFormStatus(s)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: formStatus === s ? colors.primary : colors.surfaceSecondary }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: formStatus === s ? '#fff' : colors.textSecondary }}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Input label="Progress (%)" value={formProgress} onChangeText={setFormProgress} keyboardType="numeric" placeholder="0-100" />
          <View style={{ marginTop: 12, marginBottom: 20 }}>
            <Input label="Score" value={formScore} onChangeText={setFormScore} keyboardType="numeric" placeholder="Score" />
          </View>
          <Button title="Save Changes" onPress={handleEdit} loading={saving} />
        </View>
      </Modal>
    </View>
  )
}
