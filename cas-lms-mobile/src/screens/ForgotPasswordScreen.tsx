import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { getUsers, createNotification } from '../services/api'
import { Input, Button } from '../components/ui'

export default function ForgotPasswordScreen() {
  const navigation = useNavigation<any>()
  const { colors } = useTheme()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    setError('')
    if (!email) { setError('Please enter your email'); return }
    setLoading(true)
    try {
      const res = await getUsers()
      const user = res.data.find((u: any) => u.email === email)
      if (!user) { setError('No account found with this email.'); setLoading(false); return }
      const admin = res.data.find((u: any) => u.role === 'admin')
      if (admin) {
        await createNotification({ userId: admin.id, title: 'Password Reset Request', message: `${user.name} (${user.email}) is requesting a password reset.`, type: 'system', read: false, createdAt: new Date().toISOString() })
      }
      setSent(true)
    } catch { setError('Cannot connect to server.') }
    finally { setLoading(false) }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 48, marginBottom: 32 }}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={{ width: 56, height: 56, backgroundColor: colors.primaryLight, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
          <Ionicons name="lock-closed-outline" size={26} color={colors.primary} />
        </View>

        {sent ? (
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <View style={{ width: 72, height: 72, backgroundColor: colors.successLight, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Ionicons name="checkmark-circle-outline" size={40} color={colors.success} />
            </View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 8 }}>Request Sent!</Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 32 }}>
              Your password reset request has been sent to the administrator. They will contact you with further instructions.
            </Text>
            <Button title="Back to Login" onPress={() => navigation.navigate('Login')} />
          </View>
        ) : (
          <>
            <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 8 }}>Forgot Password?</Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28, lineHeight: 22 }}>
              Enter your email and we'll notify the administrator to reset your password.
            </Text>
            {error ? (
              <View style={{ backgroundColor: colors.errorLight, borderRadius: 12, padding: 12, marginBottom: 16 }}>
                <Text style={{ fontSize: 13, color: colors.error }}>{error}</Text>
              </View>
            ) : null}
            <Input label="Email Address" value={email} onChangeText={setEmail} placeholder="Enter your email" keyboardType="email-address" autoCapitalize="none" />
            <View style={{ marginTop: 20 }}>
              <Button title="Send Reset Request" onPress={handleSubmit} loading={loading} />
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
