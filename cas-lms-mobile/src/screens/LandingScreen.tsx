import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { fonts } from '../components/ui'

const { width } = Dimensions.get('window')

const features = [
  { icon: 'people-outline', title: 'Role-Based Access', desc: 'Tailored dashboards for Admins, Teachers, and Students.' },
  { icon: 'book-outline', title: 'Subject Management', desc: 'Create, manage, and track subjects with ease.' },
  { icon: 'bar-chart-outline', title: 'Performance Analytics', desc: 'Track learning activity and academic performance.' },
  { icon: 'shield-checkmark-outline', title: 'Secure Platform', desc: 'Role-based permissions and data protection.' },
  { icon: 'flash-outline', title: 'Real-time Updates', desc: 'Instant notifications and live progress tracking.' },
  { icon: 'phone-portrait-outline', title: 'Mobile Ready', desc: 'Access your LMS anywhere, anytime on mobile.' },
]

export default function LandingScreen() {
  const navigation = useNavigation<any>()
  const { colors, toggleTheme, isDark } = useTheme()
  const { user, isAuthenticated } = useAuth()

  const handleCTA = () => {
    if (isAuthenticated && user) {
      navigation.navigate(
        user.role === 'admin' ? 'AdminDashboard'
        : user.role === 'teacher' ? 'TeacherDashboard'
        : 'StudentDashboard'
      )
    } else {
      navigation.navigate('Login')
    }
  }

  // Derived semantic colors that adapt to light/dark
  const heroText = isDark ? '#ffffff' : colors.text
  const heroSubText = isDark ? 'rgba(255,255,255,0.55)' : colors.textSecondary
  const heroMuted = isDark ? 'rgba(255,255,255,0.38)' : colors.textMuted
  const heroBg = isDark ? colors.background : '#ffffff'
  const cardBg = isDark ? 'rgba(255,255,255,0.04)' : colors.surfaceSecondary
  const cardBorder = isDark ? 'rgba(255,255,255,0.08)' : colors.border
  const ctaBg = isDark ? colors.primaryLight : colors.primaryLight
  const ctaBorder = isDark ? colors.border : colors.border
  const navBadgeBg = isDark ? 'rgba(107,176,113,0.15)' : colors.primaryLight
  const dividerColor = isDark ? 'rgba(255,255,255,0.08)' : colors.border

  // CTA button: dark mode → white button with dark text; light mode → primary green
  const ctaBtnBg = isDark ? '#ffffff' : colors.primary
  const ctaBtnText = isDark ? colors.background : '#ffffff'

  return (
    <View style={{ flex: 1, backgroundColor: heroBg }}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Nav */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{
              width: 36, height: 36, backgroundColor: colors.primary,
              borderRadius: 10, alignItems: 'center', justifyContent: 'center',
            }}>
              <Ionicons name="book-outline" size={18} color="#fff" />
            </View>
            <Text style={{ fontSize: 20, fontFamily: fonts.extrabold, color: heroText }}>CAS</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <TouchableOpacity onPress={toggleTheme} style={{ padding: 8 }}>
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={20}
                color={heroSubText}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleCTA} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="person-outline" size={18} color={heroSubText} />
              <Text style={{ fontSize: 13, fontFamily: fonts.semibold, color: heroSubText }}>
                {isAuthenticated ? 'Dashboard' : 'Sign In'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero */}
        <View style={{ paddingHorizontal: 24, paddingTop: 40, paddingBottom: 60, alignItems: 'center' }}>
          {/* Badge */}
          <View style={{
            backgroundColor: navBadgeBg,
            borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
            flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 24,
          }}>
            <Ionicons name="book-outline" size={14} color={colors.primary} />
            <Text style={{ fontSize: 12, fontFamily: fonts.medium, color: heroSubText }}>
              Empowering Education with CAS
            </Text>
          </View>

          <Text style={{
            fontSize: 36, fontFamily: fonts.regular,
            color: heroText, textAlign: 'center', lineHeight: 44, marginBottom: 4,
          }}>
            One Platform for
          </Text>
          <Text style={{
            fontSize: 36, fontFamily: fonts.regular,
            color: heroSubText, textAlign: 'center', lineHeight: 44, marginBottom: 20,
          }}>
            Smarter Learning
          </Text>
          <Text style={{
            fontSize: 14, fontFamily: fonts.regular,
            color: heroMuted, textAlign: 'center', lineHeight: 22,
            marginBottom: 12, maxWidth: 300,
          }}>
            The CAS Learning Management System — modern education meets seamless technology.
          </Text>
          <Text style={{
            fontSize: 12, fontFamily: fonts.regular,
            color: heroMuted, textAlign: 'center', lineHeight: 18,
            marginBottom: 32, maxWidth: 300,
          }}>
            Serving students from Elementary to Senior High School in Mangaldan, Pangasinan.
          </Text>

          {/* CTA Buttons */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              onPress={handleCTA}
              style={{
                backgroundColor: ctaBtnBg, borderRadius: 24,
                paddingHorizontal: 24, paddingVertical: 12,
                flexDirection: 'row', alignItems: 'center', gap: 6,
              }}
            >
              <Text style={{ fontSize: 14, fontFamily: fonts.bold, color: ctaBtnText }}>Open App</Text>
              <Ionicons name="arrow-forward" size={14} color={ctaBtnText} />
            </TouchableOpacity>
            <TouchableOpacity style={{
              borderWidth: 1, borderColor: cardBorder,
              borderRadius: 24, paddingHorizontal: 24, paddingVertical: 12,
            }}>
              <Text style={{ fontSize: 14, fontFamily: fonts.semibold, color: heroSubText }}>Learn More</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 24, paddingBottom: 48 }}>
          {[
            { v: '2,945+', l: 'Students' },
            { v: '148', l: 'Subjects' },
            { v: '36', l: 'Instructors' },
          ].map(s => (
            <View key={s.l} style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 22, fontFamily: fonts.extrabold, color: heroText }}>{s.v}</Text>
              <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: heroMuted, marginTop: 2 }}>{s.l}</Text>
            </View>
          ))}
        </View>

        {/* Features */}
        <View style={{ paddingHorizontal: 24, paddingBottom: 48 }}>
          <Text style={{
            fontSize: 22, fontFamily: fonts.regular,
            color: heroText, textAlign: 'center', marginBottom: 8,
          }}>
            Why Choose CAS?
          </Text>
          <Text style={{
            fontSize: 13, fontFamily: fonts.regular,
            color: heroMuted, textAlign: 'center', marginBottom: 24,
          }}>
            Built for modern education
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {features.map(f => (
              <View
                key={f.title}
                style={{
                  width: (width - 60) / 2,
                  backgroundColor: cardBg,
                  borderRadius: 16, borderWidth: 1, borderColor: cardBorder, padding: 16,
                }}
              >
                <View style={{
                  width: 36, height: 36,
                  backgroundColor: isDark ? colors.primaryLight : colors.primaryLight,
                  borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10,
                }}>
                  <Ionicons name={f.icon as any} size={18} color={colors.primary} />
                </View>
                <Text style={{ fontSize: 12, fontFamily: fonts.bold, color: heroText, marginBottom: 4 }}>
                  {f.title}
                </Text>
                <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: heroMuted, lineHeight: 16 }}>
                  {f.desc}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* CTA Banner */}
        <View style={{
          marginHorizontal: 24, marginBottom: 48,
          backgroundColor: ctaBg,
          borderRadius: 20, borderWidth: 1, borderColor: ctaBorder,
          padding: 28, alignItems: 'center',
        }}>
          <Text style={{
            fontSize: 20, fontFamily: fonts.regular,
            color: heroText, textAlign: 'center', marginBottom: 8,
          }}>
            Ready to Start Learning?
          </Text>
          <Text style={{
            fontSize: 13, fontFamily: fonts.regular,
            color: heroMuted, textAlign: 'center', marginBottom: 20,
          }}>
            Join thousands already using CAS.
          </Text>
          <TouchableOpacity
            onPress={handleCTA}
            style={{
              backgroundColor: colors.primary, borderRadius: 24,
              paddingHorizontal: 28, paddingVertical: 13,
              flexDirection: 'row', alignItems: 'center', gap: 6,
            }}
          >
            <Text style={{ fontSize: 14, fontFamily: fonts.bold, color: '#fff' }}>Get Started</Text>
            <Ionicons name="arrow-forward" size={14} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={{
          borderTopWidth: 1, borderTopColor: dividerColor,
          paddingHorizontal: 24, paddingVertical: 24,
          alignItems: 'center', gap: 12,
        }}>
          <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: heroMuted, textAlign: 'center' }}>
            Salay, Mangaldan, Pangasinan
          </Text>
          <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: heroMuted, textAlign: 'center' }}>
            © 2026 CAS Learning Management System
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Team')}>
            <Text style={{ fontSize: 11, fontFamily: fonts.semibold, color: colors.primary }}>
              Meet the Developers →
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  )
}
