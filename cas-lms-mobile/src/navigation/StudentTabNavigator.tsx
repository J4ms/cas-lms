import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { TabBarButton } from '../components/TabBarButton'
import StudentDashboardScreen from '../screens/dashboard/StudentDashboardScreen'
import MyCoursesScreen from '../screens/dashboard/MyCoursesScreen'
import GradesScreen from '../screens/dashboard/GradesScreen'
import AssessmentsScreen from '../screens/dashboard/AssessmentsScreen'
import MoreScreen from '../screens/dashboard/MoreScreen'

import MessagesScreen from '../screens/dashboard/MessagesScreen'

const Tab = createBottomTabNavigator()

export default function StudentTabNavigator() {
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
            Dashboard: 'grid-outline', 'My Subjects': 'book-outline',
            Grades: 'ribbon-outline', Assessments: 'clipboard-outline', Messages: 'chatbubble-outline', More: 'ellipsis-horizontal-outline',
          }
          return <Ionicons name={icons[route.name] as any} size={size - 2} color={color} />
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={StudentDashboardScreen} />
      <Tab.Screen name="My Subjects" component={MyCoursesScreen} />
      <Tab.Screen name="Grades" component={GradesScreen} />
      <Tab.Screen name="Assessments" component={AssessmentsScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  )
}
