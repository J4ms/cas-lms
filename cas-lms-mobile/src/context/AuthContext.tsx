import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { loginUser } from '../services/api'

export type UserRole = 'admin' | 'teacher' | 'student'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  avatar?: string
  studentId?: string
  employeeId?: string
  department?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<User>
  logout: () => void
  updateAvatar: (avatarUrl: string) => void
  isAuthenticated: boolean
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    AsyncStorage.getItem('cas-user').then(saved => {
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          // Wipe stale sessions with literal 'undefined' values
          const hasStale = Object.values(parsed).some(v => v === 'undefined')
          if (hasStale) {
            AsyncStorage.removeItem('cas-user')
          } else {
            setUser(parsed)
          }
        } catch {
          AsyncStorage.removeItem('cas-user')
        }
      }
      setLoading(false)
    })
  }, [])

  const login = async (email: string, password: string): Promise<User> => {
    const userData = await loginUser(email, password)
    // Strip undefined/null so they never get serialized as the string "undefined"
    const userObj: User = {
      id: userData.id,
      name: userData.name ?? '',
      email: userData.email ?? '',
      role: userData.role,
      ...(userData.avatar     ? { avatar:     userData.avatar }     : {}),
      ...(userData.studentId  ? { studentId:  userData.studentId }  : {}),
      ...(userData.employeeId ? { employeeId: userData.employeeId } : {}),
      ...(userData.department ? { department: userData.department } : {}),
    }
    setUser(userObj)
    await AsyncStorage.setItem('cas-user', JSON.stringify(userObj))
    return userObj
  }

  const logout = async () => {
    setUser(null)
    await AsyncStorage.removeItem('cas-user')
  }

  const updateAvatar = async (avatarUrl: string) => {
    if (!user) return
    const updated = { ...user, avatar: avatarUrl }
    setUser(updated)
    await AsyncStorage.setItem('cas-user', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateAvatar, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
