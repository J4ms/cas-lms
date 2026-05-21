import React, { useEffect, useState, useRef } from 'react'
import { View, Text, FlatList, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Modal, RefreshControl } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Avatar, EmptyState } from '../../components/ui'
import { createMessage } from '../../services/api'
import { useRealtimeSync } from '../../context/RealtimeSyncContext'

export default function MessagesScreen() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const { messages, mergeMessages, chatUsers, refreshMessages } = useRealtimeSync()
  const users = chatUsers
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [showNewConvo, setShowNewConvo] = useState(false)
  const [searchUsers, setSearchUsers] = useState('')
  const flatListRef = useRef<FlatList>(null)

  useEffect(() => {
    if (!user) return
    refreshMessages().finally(() => setLoading(false))
  }, [user, refreshMessages])

  const getConversations = () => {
    const map = new Map<number, any>()
    messages.forEach(msg => {
      if (msg.senderId !== user?.id && msg.receiverId !== user?.id) return
      const otherId = msg.senderId === user?.id ? msg.receiverId : msg.senderId
      const otherUser = users.find(u => u.id === otherId)
      if (!otherUser) return
      const existing = map.get(otherId)
      if (!existing || new Date(msg.timestamp) > new Date(existing.lastMessage.timestamp)) {
        const unread = messages.filter(m => m.senderId === otherId && m.receiverId === user?.id && !m.read).length
        map.set(otherId, { user: otherUser, lastMessage: msg, unread })
      }
    })
    return Array.from(map.values()).sort((a, b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime())
  }

  const getChatMessages = () => {
    if (!selectedUser) return []
    return messages.filter(m => (m.senderId === user?.id && m.receiverId === selectedUser.id) || (m.senderId === selectedUser.id && m.receiverId === user?.id))
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  }

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedUser || !user) return
    try {
      const res = await createMessage({ senderId: user.id, receiverId: selectedUser.id, content: newMessage.trim(), timestamp: new Date().toISOString(), read: false })
      mergeMessages([res.data])
      setNewMessage('')
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100)
    } catch (e) { console.error(e) }
  }

  const formatTime = (ts: string) => {
    const d = new Date(ts), now = new Date(), diff = now.getTime() - d.getTime()
    if (diff < 60000) return 'now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`
    if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  const roleColor = (role: string) => role === 'admin' ? '#fff9db' : role === 'teacher' ? '#e7f5ff' : colors.primaryLight

  const conversations = getConversations()
  const chatMessages = getChatMessages()
  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchUsers.toLowerCase()) || u.email.toLowerCase().includes(searchUsers.toLowerCase()))

  if (selectedUser) {
    return (
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
        {/* Chat Header */}
        <View style={{ backgroundColor: colors.surface, paddingTop: 52, paddingBottom: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity onPress={() => setSelectedUser(null)}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Avatar name={selectedUser.name} size={36} color={roleColor(selectedUser.role)} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.text }}>{selectedUser.name}</Text>
            <Text style={{ fontSize: 11, color: colors.textMuted, textTransform: 'capitalize' }}>{selectedUser.role}</Text>
          </View>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={chatMessages}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={<EmptyState icon="💬" title="No messages yet" subtitle="Say hello!" />}
          renderItem={({ item }) => {
            const isMe = item.senderId === user?.id
            return (
              <View style={{ alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                <View style={{ maxWidth: '75%', backgroundColor: isMe ? colors.primary : colors.surface, borderRadius: 16, borderBottomRightRadius: isMe ? 4 : 16, borderBottomLeftRadius: isMe ? 16 : 4, padding: 12, borderWidth: isMe ? 0 : 1, borderColor: colors.border }}>
                  <Text style={{ fontSize: 14, color: isMe ? '#fff' : colors.text }}>{item.content}</Text>
                  <Text style={{ fontSize: 10, color: isMe ? 'rgba(255,255,255,0.6)' : colors.textMuted, marginTop: 4, textAlign: 'right' }}>{formatTime(item.timestamp)}</Text>
                </View>
              </View>
            )
          }}
        />

        {/* Input */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border }}>
          <TextInput value={newMessage} onChangeText={setNewMessage} placeholder="Type a message..." placeholderTextColor={colors.textMuted} style={{ flex: 1, backgroundColor: colors.surfaceSecondary, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, color: colors.text }} onSubmitEditing={handleSend} returnKeyType="send" />
          <TouchableOpacity onPress={handleSend} disabled={!newMessage.trim()} style={{ width: 40, height: 40, backgroundColor: colors.primary, borderRadius: 20, alignItems: 'center', justifyContent: 'center', opacity: newMessage.trim() ? 1 : 0.4 }}>
            <Ionicons name="send" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Messages" />
      <View style={{ padding: 16, paddingBottom: 8, flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12 }}>
          <Ionicons name="search-outline" size={16} color={colors.textMuted} />
          <TextInput placeholder="Search conversations..." placeholderTextColor={colors.textMuted} style={{ flex: 1, paddingVertical: 10, paddingLeft: 8, fontSize: 14, color: colors.text }} />
        </View>
        <TouchableOpacity onPress={() => setShowNewConvo(true)} style={{ backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="create-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={item => String(item.user.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <EmptyState icon="💬" title="No conversations yet" subtitle="Start a new conversation" />
            <TouchableOpacity onPress={() => setShowNewConvo(true)} style={{ marginTop: 16, backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>New Conversation</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setSelectedUser(item.user)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Avatar name={item.user.name} size={44} color={roleColor(item.user.role)} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>{item.user.name}</Text>
                <Text style={{ fontSize: 11, color: colors.textMuted }}>{formatTime(item.lastMessage.timestamp)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 12, color: colors.textMuted, flex: 1 }} numberOfLines={1}>{item.lastMessage.content}</Text>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 }}>
                    <Text style={{ fontSize: 9, color: colors.textMuted, textTransform: 'capitalize' }}>{item.user.role}</Text>
                  </View>
                  {item.unread > 0 && <View style={{ width: 18, height: 18, backgroundColor: colors.primary, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 10, color: '#fff', fontWeight: '800' }}>{item.unread}</Text></View>}
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* New Conversation Modal */}
      <Modal visible={showNewConvo} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowNewConvo(false)}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 24, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>New Conversation</Text>
            <TouchableOpacity onPress={() => setShowNewConvo(false)}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, marginBottom: 12 }}>
              <Ionicons name="search-outline" size={16} color={colors.textMuted} />
              <TextInput value={searchUsers} onChangeText={setSearchUsers} placeholder="Search by name or email..." placeholderTextColor={colors.textMuted} style={{ flex: 1, paddingVertical: 10, paddingLeft: 8, fontSize: 14, color: colors.text }} autoFocus />
            </View>
          </View>
          <FlatList
            data={filteredUsers}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 4 }}
            ListEmptyComponent={<EmptyState icon="👤" title="No users found" />}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => { setSelectedUser(item); setShowNewConvo(false); setSearchUsers('') }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <Avatar name={item.name} size={40} color={roleColor(item.role)} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{item.name}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{item.email}</Text>
                </View>
                <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 10, color: colors.textSecondary, textTransform: 'capitalize', fontWeight: '600' }}>{item.role}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  )
}
