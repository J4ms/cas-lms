import React from 'react'
import { Pressable, StyleSheet } from 'react-native'
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs'
import { useTheme } from '../context/ThemeContext'

export function TabBarButton(props: BottomTabBarButtonProps) {
  const { colors } = useTheme()
  const { children, onPress, accessibilityState } = props
  const focused = accessibilityState?.selected

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        (focused || pressed) && { backgroundColor: colors.primaryLight },
        pressed && { opacity: 0.85 },
      ]}
    >
      {children}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginHorizontal: 4,
    marginVertical: 6,
  },
})
