import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'

const { width } = Dimensions.get('window')

const team = [
  { name: 'Chua, James Bernard A.', role: 'Project Leader', color: '#6BB071' },
  { name: 'Urgelles, Angelo B.', role: 'System Analyst, QA', color: '#476F4D' },
  { name: 'Victorio, Kevin Lance C.', role: 'Developer, Idea Maker', color: '#B0D264' },
  { name: 'Cabugao, Renz Carl P.', role: 'System Analyst', color: '#355238' },
]

export default function TeamScreen() {
  const navigation = useNavigation<any>()
  const { colors } = useTheme()

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ backgroundColor: colors.primary, paddingTop: 56, paddingBottom: 40, paddingHorizontal: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 20 }}>
            <Ionicons name="arrow-back" size={22} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <View style={{ width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="book-outline" size={20} color="#fff" />
            </View>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#fff' }}>CAS LMS</Text>
          </View>
          <Text style={{ fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 6 }}>Development Team</Text>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>The people who built CAS LMS</Text>
        </View>

        {/* Team Grid - 2x2 */}
        <View style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
            {team.slice(0, 2).map((m, i) => <TeamCard key={i} member={m} colors={colors} size={(width - 64) / 2} />)}
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {team.slice(2, 4).map((m, i) => <TeamCard key={i + 2} member={m} colors={colors} size={(width - 64) / 2} />)}
          </View>
        </View>

        {/* Footer */}
        <View style={{ alignItems: 'center', paddingBottom: 40, paddingTop: 8 }}>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>CAS Learning Management System © 2026</Text>
          <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>React Native • TypeScript • Expo</Text>
        </View>
      </ScrollView>
    </View>
  )
}

function TeamCard({ member, colors, size }: { member: any; colors: any; size: number }) {
  const initials = member.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)
  return (
    <View style={{ width: size, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14, alignItems: 'center' }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: member.color, alignItems: 'center', justifyContent: 'center', marginBottom: 10, shadowColor: member.color, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: '#fff' }}>{initials}</Text>
      </View>
      <Text style={{ fontSize: 11, fontWeight: '700', color: colors.text, textAlign: 'center', marginBottom: 3 }}>{member.name}</Text>
      <Text style={{ fontSize: 9, color: member.color, fontWeight: '600', textAlign: 'center' }}>{member.role}</Text>
    </View>
  )
}
