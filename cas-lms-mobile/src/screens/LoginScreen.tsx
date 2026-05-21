import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { Input, Button, fonts } from '../components/ui'

export default function LoginScreen() {
  const navigation = useNavigation<any>()
  const { colors, isDark } = useTheme()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async () => {
    setError('')
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true)
    try {
      const user = await login(email.trim(), password)
      if (user.role === 'admin') navigation.replace('AdminDashboard')
      else if (user.role === 'teacher') navigation.replace('TeacherDashboard')
      else navigation.replace('StudentDashboard')
    } catch (err: any) {
      if (err?.message === 'Network Error') {
        setError('Cannot connect to server. Make sure json-server is running.')
      } else {
        setError('Invalid email or password.')
      }
    } finally { setLoading(false) }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={{ backgroundColor: colors.primary, paddingTop: 60, paddingBottom: 48, paddingHorizontal: 28, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Landing')} style={{ marginBottom: 24 }}>
            <Ionicons name="arrow-back" size={22} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <View style={{ width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="book-outline" size={20} color="#fff" />
            </View>
            <Text style={{ fontSize: 22, fontFamily: fonts.extrabold, color: '#fff' }}>CAS</Text>
          </View>
          <Text style={{ fontSize: 28, fontFamily: fonts.extrabold, color: '#fff', marginBottom: 6 }}>Hello,{'\n'}Welcome Back</Text>
          <Text style={{ fontSize: 14, fontFamily: fonts.regular, color: 'rgba(255,255,255,0.7)' }}>Sign in to your learning space</Text>
        </View>

        {/* Form */}
        <View style={{ padding: 28, gap: 16 }}>
          {error ? (
            <View style={{ backgroundColor: colors.errorLight, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.error + '40' }}>
              <Text style={{ fontSize: 13, color: colors.error }}>{error}</Text>
            </View>
          ) : null}

          <Input
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View>
            <Text style={{ fontSize: 12, fontWeight: '500', color: colors.textSecondary, marginBottom: 6 }}>Password</Text>
            <View style={{ position: 'relative' }}>
              <Input
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                style={{ paddingRight: 48 }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 14, top: 13 }}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={{ alignSelf: 'flex-end' }}>
            <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '600' }}>Forgot Password?</Text>
          </TouchableOpacity>

          <Button title="Sign In" onPress={handleLogin} loading={loading} />

          {/* Demo accounts */}
          <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 12, padding: 14, marginTop: 4 }}>
            <Text style={{ fontSize: 11, fontFamily: fonts.bold, color: colors.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Demo Accounts</Text>
            {[
              { role: 'Admin', email: 'admin@cas.edu', pass: 'admin123' },
              { role: 'Teacher', email: 'teacher@cas.edu', pass: 'teacher123' },
              { role: 'Student', email: 'student@cas.edu', pass: 'student123' },
            ].map(a => (
              <TouchableOpacity key={a.role} onPress={() => { setEmail(a.email); setPassword(a.pass) }} style={{ paddingVertical: 4 }}>
                <Text style={{ fontSize: 12, fontFamily: fonts.regular, color: colors.textSecondary }}>
                  <Text style={{ fontFamily: fonts.bold, color: colors.text }}>{a.role}:</Text> {a.email}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Developed by */}
          <TouchableOpacity onPress={() => navigation.navigate('Team')} style={{ alignItems: 'center', paddingTop: 8 }}>
            <Text style={{ fontSize: 12, fontFamily: fonts.regular, color: colors.textMuted }}>
              Developed by <Text style={{ fontFamily: fonts.bold, color: colors.primary }}>CAS Dev Team →</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
