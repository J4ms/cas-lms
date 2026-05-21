import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useColorScheme } from 'react-native'

type Theme = 'light' | 'dark'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  isDark: boolean
  colors: typeof lightColors
}

// ─── LIGHT MODE ───────────────────────────────────────────────────────────────
// Soft sage background with forest green accents
export const lightColors = {
  primary:          '#2d7d4c',
  primaryLight:     '#e4eae6',
  primaryDark:      '#1d5734',
  primaryGlow:      '#52a06e',

  background:       '#f2f5f3',
  surface:          '#ffffff',
  surfaceSecondary: '#e4eae6',
  surfaceTertiary:  '#eef6f0',

  border:           '#e4eae6',
  borderStrong:     '#d4e8db',

  text:             '#0f172a',   // slate-900
  textSecondary:    '#374151',   // gray-700
  textMuted:        '#6b7280',   // gray-500

  success:          '#059669',   // emerald-600
  successLight:     '#d1fae5',
  error:            '#dc2626',   // red-600
  errorLight:       '#fef2f2',
  warning:          '#d97706',   // amber-600
  warningLight:     '#fffbeb',
  info:             '#0284c7',   // sky-600
  infoLight:        '#f0f9ff',

  // kept for legacy references
  dark900: '#060d0d',
  dark800: '#0b1512',
  dark700: '#101e1a',
  dark600: '#162620',
}

// ─── DARK MODE ────────────────────────────────────────────────────────────────
// Black/slate surfaces with forest green accents
export const darkColors: typeof lightColors = {
  primary:          '#479b6a',
  primaryLight:     '#1e293b',
  primaryDark:      '#7bb992',
  primaryGlow:      '#2d7d4c',

  background:       '#0a0f0c',
  surface:          '#111916',
  surfaceSecondary: '#1a2420',
  surfaceTertiary:  '#243029',

  border:           '#1a2420',
  borderStrong:     '#2d3d35',

  text:             '#f2f5f3',
  textSecondary:    '#a9d1b7',
  textMuted:        '#7bb992',

  success:          '#34d399',   // emerald-400
  successLight:     '#162620',
  error:            '#f87171',   // red-400
  errorLight:       '#1c0a0a',
  warning:          '#fbbf24',   // amber-400
  warningLight:     '#1c1500',
  info:             '#38bdf8',   // sky-400
  infoLight:        '#0a1520',

  // kept for legacy references
  dark900: '#0f172a',
  dark800: '#1e293b',
  dark700: '#334155',
  dark600: '#475569',
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme()
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    AsyncStorage.getItem('cas-theme').then(saved => {
      if (saved === 'dark' || saved === 'light') setTheme(saved)
      else setTheme(systemScheme === 'dark' ? 'dark' : 'light')
    })
  }, [])

  const toggleTheme = async () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    await AsyncStorage.setItem('cas-theme', next)
  }

  const colors = theme === 'dark' ? darkColors : lightColors

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark', colors }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
