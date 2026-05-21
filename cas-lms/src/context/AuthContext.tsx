import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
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
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cas-user')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        const hasStaleUndefined = Object.values(parsed).some(v => v === 'undefined')
        if (!hasStaleUndefined) {
          return parsed
        }
      } catch {
        // Fallback to null below
      }
    }
    return null
  })
  const [loading] = useState(false)

  useEffect(() => {
    if (!user) {
      localStorage.removeItem('cas-user')
    }
  }, [user])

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
    localStorage.setItem('cas-user', JSON.stringify(userObj))
    return userObj
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('cas-user')
  }

  const updateAvatar = (avatarUrl: string) => {
    if (!user) return
    const updated = { ...user, avatar: avatarUrl }
    setUser(updated)
    localStorage.setItem('cas-user', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateAvatar, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
