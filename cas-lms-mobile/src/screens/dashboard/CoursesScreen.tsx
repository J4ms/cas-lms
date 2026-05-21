import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Modal, TextInput, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, EmptyState, Button, Input } from '../../components/ui'
import { getCourses, getUsers, createCourse } from '../../services/api'

const LEVELS = ['Pre-school','Elementary','Junior High School','Senior High School']
const STRANDS = ['','ABM','STEM','HUMSS','GAS']

function generateJoinCode(name: string) {
  const prefix = name.replace(/[^A-Z]/gi,'').substring(0,4).toUpperCase()
  const suffix = Math.random().toString(36).substring(2,5).toUpperCase()
  return `${prefix}-${suffix}`
}

export default function CoursesScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [courses, setCourses] = useState<any[]>([])
  const [instructors, setInstructors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string|null>(null)
  const [saving, setSaving] = useState(false)
  const [formName, setFormName] = useState('')
  const [formLevel, setFormLevel] = useState('Senior High School')
  const [formStrand, setFormStrand] = useState('')
  const [formGrade, setFormGrade] = useState('Grade 11')
  const [formDuration, setFormDuration] = useState('')

  const isTeacher = user?.role === 'teacher'
  const isAdmin = user?.role === 'admin'

  const fetchData = async () => {
    try {
      const [coursesRes, usersRes] = await Promise.all([getCourses(), getUsers()])
      let data = coursesRes.data
      if (isTeacher && user) data = data.filter((c: any) => c.instructorId === user.id)
      setCourses(data)
      setInstructors(usersRes.data.filter((u: any) => u.role === 'teacher'))
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const handleCreate = async () => {
    if (!formName || !user) return
    setSaving(true)
    try {
      await createCourse({ name: formName, category: 'General', level: formLevel, strand: formStrand, gradeLevel: formGrade, instructorId: user.id, duration: formDuration, students: 0, status: 'Active', description: '', joinCode: generateJoinCode(formName), createdAt: new Date().toISOString().split('T')[0] })
      setShowCreate(false); setFormName(''); setFormStrand(''); setFormDuration(''); fetchData()
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const filtered = courses.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={isTeacher ? 'My Subjects' : 'All Subjects'} />

      <View style={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12 }}>
            <Ionicons name="search-outline" size={16} color={colors.textMuted} />
            <TextInput value={search} onChangeText={setSearch} placeholder="Search subjects..." placeholderTextColor={colors.textMuted} style={{ flex: 1, paddingVertical: 10, paddingLeft: 8, fontSize: 14, color: colors.text }} />
          </View>
          {(isTeacher || isAdmin) && (
            <TouchableOpacity onPress={() => setShowCreate(true)} style={{ backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>
        {filtered.map(course => {
          const instructor = instructors.find(i => i.id === course.instructorId)
          return (
            <Card key={course.id}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                <View style={{ width: 44, height: 44, backgroundColor: colors.primaryLight, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="book-outline" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 2 }}>{course.name}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted, marginBottom: 6 }}>{instructor?.name || 'Unknown'} • {course.gradeLevel} {course.strand ? `• ${course.strand}` : ''}</Text>
                  <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                    <Badge label={course.status} />
                    <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                      <Text style={{ fontSize: 10, color: colors.textSecondary }}>{course.students} students</Text>
                    </View>
                    {course.duration && <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><Text style={{ fontSize: 10, color: colors.textSecondary }}>{course.duration}</Text></View>}
                  </View>
                </View>
                {course.joinCode && (
                  <TouchableOpacity onPress={() => { setCopiedCode(course.joinCode); setTimeout(() => setCopiedCode(null), 2000) }} style={{ backgroundColor: colors.primaryLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: colors.primary, fontFamily: 'monospace' }}>
                      {copiedCode === course.joinCode ? '✓ Copied' : course.joinCode}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </Card>
          )
        })}
        {filtered.length === 0 && <EmptyState icon="📚" title="No subjects found" />}
      </ScrollView>

      <Modal visible={showCreate} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowCreate(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Add New Subject</Text>
            <TouchableOpacity onPress={() => setShowCreate(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
            <Input label="Subject Name" value={formName} onChangeText={setFormName} placeholder="e.g. Practical Research 1" />
            <View>
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6 }}>Level</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {LEVELS.map(l => (
                  <TouchableOpacity key={l} onPress={() => setFormLevel(l)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: formLevel === l ? colors.primary : colors.surfaceSecondary }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: formLevel === l ? '#fff' : colors.textSecondary }}>{l}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <Input label="Grade Level" value={formGrade} onChangeText={setFormGrade} placeholder="e.g. Grade 11" />
            <View>
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6 }}>Strand (SHS only)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {STRANDS.map(s => (
                  <TouchableOpacity key={s} onPress={() => setFormStrand(s)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: formStrand === s ? colors.primary : colors.surfaceSecondary }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: formStrand === s ? '#fff' : colors.textSecondary }}>{s || 'None'}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <Input label="Duration" value={formDuration} onChangeText={setFormDuration} placeholder="e.g. 10 weeks" />
            <View style={{ backgroundColor: colors.primaryLight, borderRadius: 12, padding: 12 }}>
              <Text style={{ fontSize: 12, color: colors.primary }}>A unique join code will be auto-generated for students to enroll.</Text>
            </View>
            <Button title="Create Subject" onPress={handleCreate} loading={saving} disabled={!formName} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}
