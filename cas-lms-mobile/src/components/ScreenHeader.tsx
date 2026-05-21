import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { Avatar } from './ui'
import { resolveAvatarUrl } from '../services/api'

interface Props {
  title: string
  subtitle?: string
  onNotifications?: () => void
  onSettings?: () => void
}

export default function ScreenHeader({ title, subtitle, onNotifications, onSettings }: Props) {
  const { colors, toggleTheme, isDark } = useTheme()
  const { user } = useAuth()
  const { unreadCount } = useNotifications()

  const roleColor = user?.role === 'admin' ? '#e67700' : user?.role === 'teacher' ? '#1971c2' : colors.primary

  return (
    <View style={{ backgroundColor: colors.surface, paddingTop: 52, paddingBottom: 14, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>{title}</Text>
          {subtitle && <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 1 }}>{subtitle}</Text>}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TouchableOpacity onPress={toggleTheme} style={{ padding: 8, backgroundColor: colors.surfaceSecondary, borderRadius: 10 }}>
            <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          {onNotifications && (
            <TouchableOpacity onPress={onNotifications} style={{ padding: 8, backgroundColor: colors.surfaceSecondary, borderRadius: 10 }}>
              <View>
                <Ionicons name="notifications-outline" size={18} color={colors.textSecondary} />
                {unreadCount > 0 && (
                  <View style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, backgroundColor: '#e03131', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 8, color: '#fff', fontWeight: '800' }}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
          {user && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surfaceSecondary, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 }}>
              <Avatar name={user.name} size={28} uri={resolveAvatarUrl(user.avatar)} />
              <View>
                <Text style={{ fontSize: 11, fontWeight: '700', color: colors.text }}>{user.name.split(' ')[0]}</Text>
                <Text style={{ fontSize: 9, color: roleColor, fontWeight: '700', textTransform: 'capitalize' }}>{user.role}</Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  )
}
