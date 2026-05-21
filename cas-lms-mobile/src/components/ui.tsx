import React from 'react'
import { View, Text, TouchableOpacity, TextInput, ActivityIndicator, ViewStyle, TextStyle, TextInputProps, Image } from 'react-native'
import { useTheme } from '../context/ThemeContext'

// Font family helpers — Plus Jakarta Sans
export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme()
  return (
    <View style={[{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 16 }, style]}>
      {children}
    </View>
  )
}

interface ButtonProps {
  title: string; onPress: () => void; variant?: 'primary'|'secondary'|'danger'|'success'
  loading?: boolean; disabled?: boolean; style?: ViewStyle; small?: boolean
}
export function Button({ title, onPress, variant = 'primary', loading, disabled, style, small }: ButtonProps) {
  const { colors } = useTheme()
  const bg = variant === 'primary' ? colors.primary : variant === 'danger' ? colors.error : variant === 'success' ? colors.success : colors.surfaceSecondary
  const textColor = variant === 'secondary' ? colors.text : '#fff'
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading} style={[{ backgroundColor: bg, borderRadius: 12, paddingVertical: small ? 8 : 13, paddingHorizontal: small ? 14 : 20, alignItems: 'center', opacity: disabled || loading ? 0.5 : 1 }, style]}>
      {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={{ color: textColor, fontFamily: fonts.bold, fontSize: small ? 12 : 14 }}>{title}</Text>}
    </TouchableOpacity>
  )
}

interface InputProps extends TextInputProps { label?: string; error?: string }
export function Input({ label, error, style, ...props }: InputProps) {
  const { colors } = useTheme()
  return (
    <View style={{ marginBottom: 4 }}>
      {label && <Text style={{ fontSize: 12, fontFamily: fonts.semibold, color: colors.textSecondary, marginBottom: 6 }}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[{ backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: error ? colors.error : colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: colors.text, fontFamily: fonts.regular }, style as TextStyle]}
        {...props}
      />
      {error && <Text style={{ fontSize: 11, fontFamily: fonts.medium, color: colors.error, marginTop: 4 }}>{error}</Text>}
    </View>
  )
}

// Badge colors — light/dark variants for each label
const badgeMapLight: Record<string, { bg: string; text: string }> = {
  Active:     { bg: '#d1fae5', text: '#065f46' },
  Completed:  { bg: '#dbeafe', text: '#1e40af' },
  Dropped:    { bg: '#f3f4f6', text: '#4b5563' },
  Flagged:    { bg: '#fee2e2', text: '#991b1b' },
  admin:      { bg: '#fef3c7', text: '#92400e' },
  teacher:    { bg: '#dbeafe', text: '#1e40af' },
  student:    { bg: '#d1fae5', text: '#065f46' },
  quiz:       { bg: '#fef3c7', text: '#92400e' },
  exam:       { bg: '#fee2e2', text: '#991b1b' },
  assignment: { bg: '#dbeafe', text: '#1e40af' },
  activity:   { bg: '#d1fae5', text: '#065f46' },
}
const badgeMapDark: Record<string, { bg: string; text: string }> = {
  Active:     { bg: '#162620', text: '#34d399' },
  Completed:  { bg: '#0f1e2e', text: '#60a5fa' },
  Dropped:    { bg: '#1f2937', text: '#9ca3af' },
  Flagged:    { bg: '#1c0a0a', text: '#f87171' },
  admin:      { bg: '#1c1500', text: '#fbbf24' },
  teacher:    { bg: '#0f1e2e', text: '#60a5fa' },
  student:    { bg: '#162620', text: '#34d399' },
  quiz:       { bg: '#1c1500', text: '#fbbf24' },
  exam:       { bg: '#1c0a0a', text: '#f87171' },
  assignment: { bg: '#0f1e2e', text: '#60a5fa' },
  activity:   { bg: '#162620', text: '#34d399' },
}
export function Badge({ label }: { label: string }) {
  const { colors, isDark } = useTheme()
  const map = isDark ? badgeMapDark : badgeMapLight
  const s = map[label] || { bg: colors.surfaceSecondary, text: colors.textMuted }
  return (
    <View style={{ backgroundColor: s.bg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Text style={{ fontSize: 10, fontFamily: fonts.bold, color: s.text }}>{label}</Text>
    </View>
  )
}

export function Avatar({ name, size = 36, color, uri }: { name: string; size?: number; color?: string; uri?: string }) {
  const { colors } = useTheme()
  const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color || colors.primaryLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />
      ) : (
        <Text style={{ fontSize: size * 0.35, fontFamily: fonts.bold, color: colors.primary }}>{initials}</Text>
      )}
    </View>
  )
}

export function Divider() {
  const { colors } = useTheme()
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
}

export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  const { colors } = useTheme()
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48 }}>
      <Text style={{ fontSize: 40, marginBottom: 12 }}>{icon}</Text>
      <Text style={{ fontSize: 15, fontFamily: fonts.bold, color: colors.text, marginBottom: 4 }}>{title}</Text>
      {subtitle && <Text style={{ fontSize: 13, fontFamily: fonts.regular, color: colors.textMuted, textAlign: 'center' }}>{subtitle}</Text>}
    </View>
  )
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <Text style={{ fontSize: 15, fontFamily: fonts.bold, color: colors.text }}>{title}</Text>
      {action && <TouchableOpacity onPress={onAction}><Text style={{ fontSize: 12, fontFamily: fonts.semibold, color: colors.primary }}>{action}</Text></TouchableOpacity>}
    </View>
  )
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const { colors } = useTheme()
  return (
    <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${Math.min(value, 100)}%`, backgroundColor: color || colors.primary, borderRadius: 3 }} />
    </View>
  )
}

export function scoreColor(score: number): string {
  if (score >= 90) return '#34d399'  // emerald-400
  if (score >= 80) return '#60a5fa'  // blue-400
  if (score >= 75) return '#fbbf24'  // amber-400
  return '#f87171'                   // red-400
}
