import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Modal, TextInput, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, Avatar, EmptyState, Button, Input } from '../../components/ui'
import { getUsers, getEnrollments, createUser, updateUser, deleteUser, flagUser, createNotification } from '../../services/api'

const TAGS = ['INC','NO EXAM','NOT PAID','FAILED','PASSED','DROPPED','PROBATION','IRREGULAR','SCHOLAR',"DEAN'S LIST",'GRADUATED','ON LEAVE']

export default function StudentsScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<any>(null)
  const [showAction, setShowAction] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showFlag, setShowFlag] = useState(false)
  const [showTags, setShowTags] = useState(false)
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formPassword, setFormPassword] = useState('')
  const [formStudentId, setFormStudentId] = useState('')
  const [flagReason, setFlagReason] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const isAdmin = user?.role === 'admin'

  const fetchData = async () => {
    try {
      const [usersRes, enrollRes] = await Promise.all([getUsers(), getEnrollments()])
      const s = usersRes.data.filter((u: any) => u.role === 'student').map((s: any) => ({
        ...s, tags: s.tags || [],
        courseCount: enrollRes.data.filter((e: any) => e.studentId === s.id).length
      }))
      setStudents(s)
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const handleCreate = async () => {
    if (!formName || !formEmail || !formPassword) return
    setSaving(true)
    try {
      await createUser({ name: formName, email: formEmail, password: formPassword, role: 'student', avatar: '', studentId: formStudentId || `STU-${Date.now().toString().slice(-3)}`, enrolledAt: new Date().toISOString().split('T')[0], flagged: false, flagReason: '', tags: [], createdAt: new Date().toISOString().split('T')[0] })
      await createNotification({ userId: user?.id, title: 'New Student Created', message: `${formName} added as student`, type: 'enrollment', read: false, createdAt: new Date().toISOString() })
      setShowCreate(false); setFormName(''); setFormEmail(''); setFormPassword(''); setFormStudentId(''); fetchData()
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handleEdit = async () => {
    if (!selected || !formName || !formEmail) return
    setSaving(true)
    try {
      await updateUser(selected.id, { name: formName, email: formEmail, studentId: formStudentId, ...(formPassword ? { password: formPassword } : {}) })
      setShowEdit(false); setFormName(''); setFormEmail(''); setFormPassword(''); setFormStudentId(''); fetchData()
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handleFlag = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const nf = !selected.flagged
      await flagUser(selected.id, nf, nf ? flagReason : '')
      if (nf) await createNotification({ userId: user?.id, title: 'Student Flagged', message: `${selected.name}: ${flagReason}`, type: 'flag', read: false, createdAt: new Date().toISOString() })
      setShowFlag(false); setFlagReason(''); fetchData()
    } catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handleSaveTags = async () => {
    if (!selected) return
    setSaving(true)
    try { await updateUser(selected.id, { tags: selectedTags }); setShowTags(false); fetchData() }
    catch (e) { console.error(e) } finally { setSaving(false) }
  }

  const handleDelete = async (id: number) => {
    Alert.alert('Delete Student', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteUser(id); fetchData() } }
    ])
  }

  const filtered = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Students" />
      <View style={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12 }}>
            <Ionicons name="search-outline" size={16} color={colors.textMuted} />
            <TextInput value={search} onChangeText={setSearch} placeholder="Search students..." placeholderTextColor={colors.textMuted} style={{ flex: 1, paddingVertical: 10, paddingLeft: 8, fontSize: 14, color: colors.text }} />
          </View>
          {isAdmin && <TouchableOpacity onPress={() => setShowCreate(true)} style={{ backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="add" size={22} color="#fff" /></TouchableOpacity>}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 8 }}>
        {filtered.map(s => (
          <Card key={s.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar name={s.name} size={40} color={s.flagged ? '#fff5f5' : undefined} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>{s.name}</Text>
                  {!!s.flagged && <Ionicons name="warning" size={14} color={colors.error} />}
                </View>
                <Text style={{ fontSize: 11, color: colors.textMuted }}>{s.studentId || s.email} • {s.courseCount} subjects</Text>
                {s.tags?.length > 0 && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                    {s.tags.slice(0, 3).map((t: string) => <Badge key={t} label={t} />)}
                  </View>
                )}
              </View>
              {isAdmin && (
                <TouchableOpacity onPress={() => { setSelected(s); setShowAction(true) }} style={{ padding: 6 }}>
                  <Ionicons name="ellipsis-vertical" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </Card>
        ))}
        {filtered.length === 0 && <EmptyState icon="👥" title="No students found" />}
      </ScrollView>

      {/* Action Sheet */}
      <Modal visible={showAction} animationType="slide" transparent onRequestClose={() => setShowAction(false)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} onPress={() => setShowAction(false)} />
        <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, gap: 4 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 12 }}>{selected?.name}</Text>
          {[
            { label: '✏️ Edit Student', action: () => { setFormName(selected?.name || ''); setFormEmail(selected?.email || ''); setFormStudentId(selected?.studentId || ''); setFormPassword(''); setShowAction(false); setShowEdit(true) } },
            { label: '🏷️ Manage Tags', action: () => { setSelectedTags(selected?.tags || []); setShowAction(false); setShowTags(true) } },
            { label: selected?.flagged ? '✅ Remove Flag' : '⚠️ Flag Student', action: () => { setFlagReason(selected?.flagReason || ''); setShowAction(false); setShowFlag(true) } },
            { label: '🗑️ Delete', action: () => { setShowAction(false); handleDelete(selected?.id) }, danger: true },
          ].map(item => (
            <TouchableOpacity key={item.label} onPress={item.action} style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <Text style={{ fontSize: 15, color: item.danger ? colors.error : colors.text }}>{item.label}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity onPress={() => setShowAction(false)} style={{ paddingVertical: 14, alignItems: 'center' }}>
            <Text style={{ fontSize: 15, color: colors.textMuted }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Create Modal */}
      <Modal visible={showCreate} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowCreate(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Add Student</Text>
            <TouchableOpacity onPress={() => setShowCreate(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ gap: 14 }}>
            <Input label="Full Name" value={formName} onChangeText={setFormName} placeholder="Enter full name" />
            <Input label="Email" value={formEmail} onChangeText={setFormEmail} placeholder="Enter email" keyboardType="email-address" autoCapitalize="none" />
            <Input label="Password" value={formPassword} onChangeText={setFormPassword} placeholder="Enter password" secureTextEntry />
            <Input label="Student ID (optional)" value={formStudentId} onChangeText={setFormStudentId} placeholder="e.g. STU-050" />
            <Button title="Create Student" onPress={handleCreate} loading={saving} disabled={!formName || !formEmail || !formPassword} />
          </ScrollView>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal visible={showEdit} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowEdit(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Edit Student</Text>
            <TouchableOpacity onPress={() => setShowEdit(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ gap: 14 }}>
            <Input label="Full Name" value={formName} onChangeText={setFormName} placeholder="Enter full name" />
            <Input label="Email" value={formEmail} onChangeText={setFormEmail} placeholder="Enter email" keyboardType="email-address" autoCapitalize="none" />
            <Input label="Student ID" value={formStudentId} onChangeText={setFormStudentId} placeholder="e.g. STU-050" />
            <Input label="New Password (leave blank to keep)" value={formPassword} onChangeText={setFormPassword} placeholder="••••••" secureTextEntry />
            <Button title="Save Changes" onPress={handleEdit} loading={saving} disabled={!formName || !formEmail} />
          </ScrollView>
        </View>
      </Modal>

      {/* Flag Modal */}
      <Modal visible={showFlag} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowFlag(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>{selected?.flagged ? 'Remove Flag' : 'Flag Student'}</Text>
            <TouchableOpacity onPress={() => setShowFlag(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 16 }}>Student: <Text style={{ fontWeight: '700', color: colors.text }}>{selected?.name}</Text></Text>
          {!selected?.flagged && <Input label="Reason" value={flagReason} onChangeText={setFlagReason} placeholder="Reason for flagging..." />}
          <View style={{ marginTop: 20 }}>
            <Button title={selected?.flagged ? 'Remove Flag' : 'Flag Student'} onPress={handleFlag} loading={saving} variant={selected?.flagged ? 'success' : 'danger'} disabled={!selected?.flagged && !flagReason} />
          </View>
        </View>
      </Modal>

      {/* Tags Modal */}
      <Modal visible={showTags} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowTags(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Manage Tags</Text>
            <TouchableOpacity onPress={() => setShowTags(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
            {TAGS.map(tag => (
              <TouchableOpacity key={tag} onPress={() => setSelectedTags(p => p.includes(tag) ? p.filter(t => t !== tag) : [...p, tag])} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 2, borderColor: selectedTags.includes(tag) ? colors.primary : colors.border, backgroundColor: selectedTags.includes(tag) ? colors.primaryLight : 'transparent' }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: selectedTags.includes(tag) ? colors.primary : colors.textSecondary }}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Button title="Save Tags" onPress={handleSaveTags} loading={saving} />
        </View>
      </Modal>
    </View>
  )
}
