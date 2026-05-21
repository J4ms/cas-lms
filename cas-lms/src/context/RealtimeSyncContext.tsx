import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { getMessages, getUsers } from '../services/api'
import { useAuth } from './AuthContext'

export interface ChatMessage {
  id: number
  senderId: number
  receiverId: number
  content: string
  timestamp: string
  read: boolean
}

interface RealtimeSyncContextType {
  syncVersion: number
  invalidate: () => void
  messages: ChatMessage[]
  mergeMessages: (incoming: ChatMessage[]) => void
  chatUsers: Array<{ id: number; name: string; email: string; role: string }>
  refreshMessages: () => Promise<void>
}

const RealtimeSyncContext = createContext<RealtimeSyncContextType | undefined>(undefined)

function mergeById(prev: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const map = new Map<number, ChatMessage>()
  for (const m of [...prev, ...incoming]) {
    if (m?.id != null) map.set(m.id, m)
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  )
}

export function RealtimeSyncProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [syncVersion, setSyncVersion] = useState(0)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [chatUsers, setChatUsers] = useState<RealtimeSyncContextType['chatUsers']>([])

  const invalidate = useCallback(() => {
    setSyncVersion((v) => v + 1)
  }, [])

  const refreshMessages = useCallback(async () => {
    if (!user) return
    try {
      const res = await getMessages()
      setMessages((prev) => mergeById(prev, res.data))
    } catch {
      // silent
    }
  }, [user])

  const refreshUsers = useCallback(async () => {
    if (!user) return
    try {
      const res = await getUsers()
      setChatUsers(res.data.filter((u: { id: number }) => u.id !== user.id))
    } catch {
      // silent
    }
  }, [user])

  const mergeMessages = useCallback((incoming: ChatMessage[]) => {
    setMessages((prev) => mergeById(prev, incoming))
  }, [])

  // Fast poll for chat (every 2s)
  useEffect(() => {
    if (!user) {
      setMessages([])
      setChatUsers([])
      return
    }
    refreshMessages()
    refreshUsers()
    const msgInterval = setInterval(refreshMessages, 2000)
    return () => clearInterval(msgInterval)
  }, [user, refreshMessages, refreshUsers])

  // Dashboard data refresh tick (every 5s) + manual invalidate
  useEffect(() => {
    if (!user) return
    refreshUsers()
    const syncInterval = setInterval(() => {
      setSyncVersion((v) => v + 1)
      refreshUsers()
    }, 5000)
    return () => clearInterval(syncInterval)
  }, [user, refreshUsers])

  return (
    <RealtimeSyncContext.Provider
      value={{ syncVersion, invalidate, messages, mergeMessages, chatUsers, refreshMessages }}
    >
      {children}
    </RealtimeSyncContext.Provider>
  )
}

export function useRealtimeSync() {
  const ctx = useContext(RealtimeSyncContext)
  if (!ctx) throw new Error('useRealtimeSync must be used within RealtimeSyncProvider')
  return ctx
}
