import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { getNotifications, markNotificationRead, markAllNotificationsRead, createNotification } from '../services/api'
import { useAuth } from './AuthContext'

export interface Notification {
  id: number
  userId: number
  title: string
  message: string
  type: string
  isRead: boolean
  createdAt: string
}

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  markRead: (id: number) => Promise<void>
  markAllRead: () => Promise<void>
  addNotification: (data: { title: string; message: string; type: string }) => Promise<void>
  refresh: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])

  const refresh = useCallback(async () => {
    if (!user) return
    try {
      const res = await getNotifications(user.id)
      setNotifications(res.data)
    } catch { /* silent */ }
  }, [user])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 30000)
    return () => clearInterval(interval)
  }, [refresh])

  const unreadCount = notifications.filter(n => !n.isRead).length

  const markRead = async (id: number) => {
    await markNotificationRead(id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  }

  const markAllRead = async () => {
    if (!user) return
    await markAllNotificationsRead(user.id)
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
  }

  const addNotification = async (data: { title: string; message: string; type: string }) => {
    if (!user) return
    const res = await createNotification({ userId: user.id, ...data, isRead: false, createdAt: new Date().toISOString() })
    setNotifications(prev => [res.data, ...prev])
  }

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markRead, markAllRead, addNotification, refresh }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider')
  return ctx
}
