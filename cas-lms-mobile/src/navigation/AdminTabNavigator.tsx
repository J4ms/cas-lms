import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { TabBarButton } from '../components/TabBarButton'
import AdminDashboardScreen from '../screens/dashboard/AdminDashboardScreen'
import StudentsScreen from '../screens/dashboard/StudentsScreen'
import CoursesScreen from '../screens/dashboard/CoursesScreen'
import EnrollmentsScreen from '../screens/dashboard/EnrollmentsScreen'
import MoreScreen from '../screens/dashboard/MoreScreen'

import MessagesScreen from '../screens/dashboard/MessagesScreen'

const Tab = createBottomTabNavigator()

export default function AdminTabNavigator() {
  const { colors } = useTheme()
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarButton: (props) => <TabBarButton {...props} />,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 60, paddingBottom: 8 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, string> = {
            Dashboard: 'grid-outline', Students: 'people-outline',
            Subjects: 'book-outline', Enrollments: 'clipboard-outline', Messages: 'chatbubble-outline', More: 'ellipsis-horizontal-outline',
          }
          return <Ionicons name={icons[route.name] as any} size={size - 2} color={color} />
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
      <Tab.Screen name="Students" component={StudentsScreen} />
      <Tab.Screen name="Subjects" component={CoursesScreen} />
      <Tab.Screen name="Enrollments" component={EnrollmentsScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  )
}
