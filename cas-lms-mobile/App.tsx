import React from 'react'
import { View, ActivityIndicator } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans'
import { AuthProvider, useAuth } from './src/context/AuthContext'
import { ThemeProvider, useTheme } from './src/context/ThemeContext'
import { NotificationProvider } from './src/context/NotificationContext'
import { RealtimeSyncProvider } from './src/context/RealtimeSyncContext'

// Screens
import LandingScreen from './src/screens/LandingScreen'
import LoginScreen from './src/screens/LoginScreen'
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen'
import TeamScreen from './src/screens/TeamScreen'
import AdminTabNavigator from './src/navigation/AdminTabNavigator'
import TeacherTabNavigator from './src/navigation/TeacherTabNavigator'
import StudentTabNavigator from './src/navigation/StudentTabNavigator'

export type RootStackParamList = {
  Landing: undefined
  Login: undefined
  ForgotPassword: undefined
  Team: undefined
  AdminDashboard: undefined
  TeacherDashboard: undefined
  StudentDashboard: undefined
}

const Stack = createNativeStackNavigator<RootStackParamList>()

function AppNavigator() {
  const { user, loading } = useAuth()
  const { isDark, colors } = useTheme()

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!user ? (
            <>
              <Stack.Screen name="Landing" component={LandingScreen} />
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
              <Stack.Screen name="Team" component={TeamScreen} />
            </>
          ) : (
            <>
              <Stack.Screen name="Landing" component={LandingScreen} />
              <Stack.Screen name="Team" component={TeamScreen} />
              {user.role === 'admin' && <Stack.Screen name="AdminDashboard" component={AdminTabNavigator} />}
              {user.role === 'teacher' && <Stack.Screen name="TeacherDashboard" component={TeacherTabNavigator} />}
              {user.role === 'student' && <Stack.Screen name="StudentDashboard" component={StudentTabNavigator} />}
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  )
}

export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  })

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0b1512' }}>
        <ActivityIndicator color="#34d399" size="large" />
      </View>
    )
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <RealtimeSyncProvider>
            <AppNavigator />
          </RealtimeSyncProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
