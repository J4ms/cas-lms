import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Modal, Alert, Switch, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as ImagePicker from 'expo-image-picker'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { Card, Avatar, Button, Input } from '../../components/ui'
import { updateUser, loginUser, uploadAvatar, resolveAvatarUrl } from '../../services/api'

export default function MoreScreen() {
  const navigation = useNavigation<any>()
  const { colors, theme, toggleTheme, isDark } = useTheme()
  const { user, logout, updateAvatar } = useAuth()
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [activeModal, setActiveModal] = useState<'profile'|'password'|'notifications'|null>(null)

  // Profile form
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  const [avatarUri, setAvatarUri] = useState<string | undefined>(user?.avatar)

  useEffect(() => {
    setAvatarUri(user?.avatar)
  }, [user?.avatar])

  // Password form
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')

  const pickAndUploadAvatar = async () => {
    if (!user) return
    setAvatarError('')
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      setAvatarError('Photo library permission is required.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    })
    if (result.canceled || !result.assets[0]?.uri) return

    setUploadingAvatar(true)
    try {
      const { avatarUrl } = await uploadAvatar(user.id, result.assets[0].uri)
      await updateAvatar(avatarUrl)
      setAvatarUri(`${avatarUrl}?v=${Date.now()}`)
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } }
      setAvatarError(err.response?.data?.error || 'Failed to upload photo. Check XAMPP and your WiFi IP in api.ts.')
      console.error(e)
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSaveProfile = async () => {
    if (!user) return
    setSaving(true)
    try {
      await updateUser(user.id, { name, email })
      const updated = { ...user, name, email }
      await AsyncStorage.setItem('cas-user', JSON.stringify(updated))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) { console.error(e) }
    finally { setSaving(false) }
  }

  const handleChangePassword = async () => {
    setPwError(''); setPwSuccess('')
    if (!currentPw || !newPw || !confirmPw) { setPwError('Fill in all fields'); return }
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return }
    if (newPw.length < 6) { setPwError('Password must be at least 6 characters'); return }
    if (!user) return
    setSaving(true)
    try {
      await loginUser(user.email, currentPw)
      await updateUser(user.id, { password: newPw })
      setPwSuccess('Password updated successfully!')
      setCurrentPw(''); setNewPw(''); setConfirmPw('')
    } catch { setPwError('Current password is incorrect') }
    finally { setSaving(false) }
  }

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await logout(); navigation.replace('Login') } }
    ])
  }

  const roleColor = user?.role === 'admin' ? '#e67700' : user?.role === 'teacher' ? '#1971c2' : colors.primary
  const roleBg = user?.role === 'admin' ? '#fff9db' : user?.role === 'teacher' ? '#e7f5ff' : colors.primaryLight

  const menuItems = [
    { icon: 'person-outline', label: 'Edit Profile', action: () => setActiveModal('profile'), color: colors.primary },
    { icon: 'lock-closed-outline', label: 'Change Password', action: () => setActiveModal('password'), color: '#6741d9' },
    { icon: 'notifications-outline', label: 'Notifications', action: () => setActiveModal('notifications'), color: '#e67700', badge: unreadCount > 0 ? unreadCount : undefined },
    { icon: 'people-outline', label: 'Meet the Team', action: () => navigation.navigate('Team'), color: '#2f9e44' },
    { icon: 'home-outline', label: 'Go to Home', action: () => navigation.navigate('Landing'), color: '#0c8599' },
  ]

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ backgroundColor: colors.surface, paddingTop: 52, paddingBottom: 14, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>More</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 14 }}>
        {/* Profile Card */}
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <TouchableOpacity onPress={pickAndUploadAvatar} disabled={uploadingAvatar} activeOpacity={0.8}>
              <View>
                <Avatar name={user?.name || ''} size={52} uri={resolveAvatarUrl(avatarUri || user?.avatar)} />
                {uploadingAvatar && (
                  <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 26, alignItems: 'center', justifyContent: 'center' }}>
                    <ActivityIndicator color="#fff" />
                  </View>
                )}
              </View>
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{user?.name}</Text>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 1 }}>{user?.email}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <View style={{ backgroundColor: roleBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: roleColor, textTransform: 'capitalize' }}>{user?.role}</Text>
                </View>
                {user?.studentId && <Text style={{ fontSize: 11, color: colors.textMuted }}>{user.studentId}</Text>}
                {user?.department && <Text style={{ fontSize: 11, color: colors.textMuted }}>{user.department}</Text>}
              </View>
            </View>
          </View>
        </Card>

        {/* Theme Toggle */}
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 36, height: 36, backgroundColor: isDark ? '#1c271c' : '#fff9db', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={isDark ? 'moon-outline' : 'sunny-outline'} size={18} color={isDark ? '#B0D264' : '#e67700'} />
              </View>
              <View>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>Dark Mode</Text>
                <Text style={{ fontSize: 11, color: colors.textMuted }}>Currently: {theme}</Text>
              </View>
            </View>
            <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ false: colors.border, true: colors.primary }} thumbColor="#fff" />
          </View>
        </Card>

        {/* Menu Items */}
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {menuItems.map((item, i) => (
            <TouchableOpacity key={item.label} onPress={item.action} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: i < menuItems.length - 1 ? 1 : 0, borderBottomColor: colors.border }}>
              <View style={{ width: 36, height: 36, backgroundColor: item.color + '20', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={item.icon as any} size={18} color={item.color} />
              </View>
              <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: colors.text }}>{item.label}</Text>
              {item.badge ? (
                <View style={{ width: 20, height: 20, backgroundColor: '#e03131', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 10, color: '#fff', fontWeight: '800' }}>{item.badge}</Text>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </Card>

        {/* Sign Out */}
        <TouchableOpacity onPress={handleLogout} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#fff5f5', borderRadius: 14, paddingVertical: 14, borderWidth: 1, borderColor: '#ffc9c9' }}>
          <Ionicons name="log-out-outline" size={18} color="#e03131" />
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#e03131' }}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: 11, color: colors.textMuted, textAlign: 'center' }}>CAS LMS © 2026</Text>
      </ScrollView>

      {/* Profile Modal */}
      <Modal visible={activeModal === 'profile'} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setActiveModal(null)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Edit Profile</Text>
            <TouchableOpacity onPress={() => setActiveModal(null)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <TouchableOpacity onPress={pickAndUploadAvatar} disabled={uploadingAvatar} activeOpacity={0.8}>
              <View>
                <Avatar name={name} size={64} uri={resolveAvatarUrl(avatarUri || user?.avatar)} />
                {uploadingAvatar ? (
                  <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 32, alignItems: 'center', justifyContent: 'center' }}>
                    <ActivityIndicator color="#fff" />
                  </View>
                ) : (
                  <View style={{ position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.background }}>
                    <Ionicons name="camera" size={14} color="#fff" />
                  </View>
                )}
              </View>
            </TouchableOpacity>
            <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 8 }}>Tap photo to change</Text>
            {avatarError ? <Text style={{ fontSize: 11, color: '#e03131', marginTop: 6, textAlign: 'center' }}>{avatarError}</Text> : null}
            <View style={{ marginTop: 10, backgroundColor: roleBg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: roleColor, textTransform: 'capitalize' }}>{user?.role}</Text>
            </View>
          </View>
          <View style={{ gap: 14 }}>
            <Input label="Full Name" value={name} onChangeText={setName} placeholder="Your name" />
            <Input label="Email" value={email} onChangeText={setEmail} placeholder="Your email" keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View style={{ marginTop: 24 }}>
            <Button title={saved ? '✓ Saved!' : 'Save Changes'} onPress={handleSaveProfile} loading={saving} />
          </View>
        </View>
      </Modal>

      {/* Password Modal */}
      <Modal visible={activeModal === 'password'} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setActiveModal(null)}>
        <View style={{ flex: 1, backgroundColor: colors.background, padding: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Change Password</Text>
            <TouchableOpacity onPress={() => setActiveModal(null)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          {pwError ? <View style={{ backgroundColor: '#fff5f5', borderRadius: 10, padding: 12, marginBottom: 14 }}><Text style={{ color: '#e03131', fontSize: 13 }}>{pwError}</Text></View> : null}
          {pwSuccess ? <View style={{ backgroundColor: '#ebfbee', borderRadius: 10, padding: 12, marginBottom: 14 }}><Text style={{ color: '#2f9e44', fontSize: 13 }}>{pwSuccess}</Text></View> : null}
          <View style={{ gap: 14 }}>
            <Input label="Current Password" value={currentPw} onChangeText={setCurrentPw} secureTextEntry placeholder="Current password" />
            <Input label="New Password" value={newPw} onChangeText={setNewPw} secureTextEntry placeholder="New password (min 6 chars)" />
            <Input label="Confirm New Password" value={confirmPw} onChangeText={setConfirmPw} secureTextEntry placeholder="Confirm new password" />
          </View>
          <View style={{ marginTop: 24 }}>
            <Button title="Update Password" onPress={handleChangePassword} loading={saving} />
          </View>
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal visible={activeModal === 'notifications'} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setActiveModal(null)}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 24, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {unreadCount > 0 && <TouchableOpacity onPress={markAllRead}><Text style={{ fontSize: 12, color: colors.primary, fontWeight: '600' }}>Mark all read</Text></TouchableOpacity>}
              <TouchableOpacity onPress={() => setActiveModal(null)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
            </View>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
            {notifications.length === 0 && (
              <View style={{ alignItems: 'center', paddingTop: 60 }}>
                <Text style={{ fontSize: 40, marginBottom: 12 }}>🔔</Text>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>No notifications</Text>
              </View>
            )}
            {notifications.map(n => (
              <TouchableOpacity key={n.id} onPress={() => markRead(n.id)} style={{ backgroundColor: n.isRead ? colors.surface : colors.primaryLight, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: colors.text, flex: 1 }}>{n.title}</Text>
                  {!n.isRead && <View style={{ width: 8, height: 8, backgroundColor: colors.primary, borderRadius: 4, marginTop: 3 }} />}
                </View>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>{n.message}</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 4 }}>{new Date(n.createdAt).toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}
