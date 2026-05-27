import { Outlet, Link, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNotifications } from '../context/NotificationContext'
import NotificationsPanel from '../components/NotificationsPanel'
import { resolveAvatarUrl } from '../services/api'
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  ClipboardList,
  BookOpen,
  Users,
  GraduationCap,
  Search,
  Bell,
  Settings,
  LogOut,
  BookOpenCheck,
  Sun,
  Moon,
  Menu,
  X,
  Award,
  ClipboardCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'

// Role-based sidebar links
const adminLinks = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '__DASHBOARD__', id: 'dash' },
  { icon: GraduationCap, label: 'Students', path: '/dashboard/students', id: 'students' },
  { icon: Users, label: 'Instructors', path: '/dashboard/instructors', id: 'instructors' },
  { icon: BookOpen, label: 'Subjects', path: '/dashboard/courses', id: 'courses' },
  { icon: ClipboardList, label: 'Enrollments', path: '/dashboard/enrollments', id: 'enrollments' },
  { icon: Award, label: 'Grades', path: '/dashboard/grades', id: 'grades' },
  { icon: MessageSquare, label: 'Messages', path: '/dashboard/messages', id: 'messages' },
  { icon: Calendar, label: 'Calendar', path: '/dashboard/calendar', id: 'calendar' },
  { icon: ClipboardCheck, label: 'Attendance', path: '/dashboard/attendance', id: 'attendance' },
]

const teacherLinks = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '__DASHBOARD__', id: 'dash' },
  { icon: BookOpen, label: 'My Subjects', path: '/dashboard/courses', id: 'subjects' },
  { icon: GraduationCap, label: 'Students', path: '/dashboard/students', id: 'students' },
  { icon: Award, label: 'Grades', path: '/dashboard/grades', id: 'grades' },
  { icon: MessageSquare, label: 'Messages', path: '/dashboard/messages', id: 'messages' },
  { icon: Calendar, label: 'Calendar', path: '/dashboard/calendar', id: 'calendar' },
  { icon: ClipboardCheck, label: 'Attendance', path: '/dashboard/attendance', id: 'attendance' },
]

const studentLinks = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '__DASHBOARD__', id: 'dash' },
  { icon: BookOpen, label: 'My Subjects', path: '/dashboard/my-courses', id: 'courses' },
  { icon: Award, label: 'My Grades', path: '/dashboard/grades', id: 'grades' },
  { icon: ClipboardList, label: 'Assessments', path: '/dashboard/assessments', id: 'assessments' },
  { icon: MessageSquare, label: 'Messages', path: '/dashboard/messages', id: 'messages' },
  { icon: Calendar, label: 'Calendar', path: '/dashboard/calendar', id: 'calendar' },
  { icon: ClipboardCheck, label: 'My Attendance', path: '/dashboard/attendance', id: 'attendance' },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { unreadCount } = useNotifications()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const toggleNotifications = () => {
    setNotificationsOpen((prev) => !prev)
    setProfileOpen(false)
  }

  const toggleProfile = () => {
    setProfileOpen((prev) => !prev)
    setNotificationsOpen(false)
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const dashboardPath = `/dashboard/${user.role}`

  const sidebarLinks = user.role === 'admin' ? adminLinks : user.role === 'teacher' ? teacherLinks : studentLinks

  const resolvedLinks = sidebarLinks.map((link) => ({
    ...link,
    path: link.path === '__DASHBOARD__' ? dashboardPath : link.path,
  }))

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-dark-900 bg-pattern transition-colors duration-300">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-surface-card dark:bg-dark-800 border-r border-slate-200 dark:border-dark-600 flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo — clicking navigates to home */}
        <div className="px-6 py-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center group-hover:bg-primary-700 transition-colors">
              <BookOpenCheck className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">CAS LMS</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {resolvedLinks.map((link) => {
            const isActive = location.pathname === link.path ||
              (link.id === 'dash' && location.pathname.match(/^\/dashboard\/(admin|teacher|student)$/))
            return (
              <Link
                key={link.id}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-700 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <link.icon className={`w-5 h-5 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500'}`} />
                {link.label}
              </Link>
            )
          })}
        </nav>

      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="relative z-30 bg-surface-card dark:bg-dark-800 border-b border-slate-200 dark:border-dark-600 px-4 md:px-8 py-4 flex items-center justify-between transition-colors duration-300">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {getPageTitle(location.pathname)}
            </h1>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <div className="hidden xl:flex flex-col items-end leading-tight mr-2">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-wide">
                {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
            {/* Search */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search anything"
                className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-dark-700 border border-slate-200 dark:border-dark-500 rounded-xl text-sm text-slate-600 dark:text-slate-300 placeholder:text-slate-400 focus:outline-none focus:border-primary-400 w-64 transition-colors"
              />
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-dark-700"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={toggleNotifications}
                className="relative p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-dark-700"
                aria-label="Open notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <NotificationsPanel isOpen={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
            </div>

            {/* Settings */}
            <Link
              to="/dashboard/settings"
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-dark-700"
              aria-label="Go to settings"
            >
              <Settings className="w-5 h-5" />
            </Link>

            {/* User profile dropdown */}
            <div className="relative z-[100]">
              <button
                type="button"
                onClick={toggleProfile}
                className="flex items-center gap-3 p-2 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-dark-600 transition-all cursor-pointer"
                aria-label="Open profile menu"
              >
                <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center overflow-hidden">
                  {user.avatar ? (
                    <img src={resolveAvatarUrl(user.avatar)} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                      {user.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{user.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{user.role}</p>
                </div>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setProfileOpen(false)}
                      className="fixed inset-0 z-[100] cursor-default"
                      aria-hidden
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 mt-2 w-[min(100vw-1rem,18rem)] bg-surface-elevated dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-2xl shadow-xl z-[110] overflow-hidden pointer-events-auto"
                    >
                      <div className="p-3 border-b border-slate-100 dark:border-dark-600">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                            {user.avatar ? (
                              <img src={resolveAvatarUrl(user.avatar)} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-sm font-bold text-primary-700 dark:text-primary-300">{user.name.charAt(0)}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{user.name}</div>
                            <div className="text-xs text-slate-400 capitalize">{user.role}</div>
                            {(user.studentId || user.employeeId) && (
                              <div className="text-[10px] text-primary-600 dark:text-primary-400 font-mono font-semibold mt-0.5">
                                {user.studentId || user.employeeId}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col py-1">
                        {location.pathname !== dashboardPath && (
                          <Link
                            to={dashboardPath}
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors cursor-pointer"
                          >
                            <LayoutDashboard className="w-4 h-4 text-slate-400" />
                            My Dashboard
                          </Link>
                        )}
                        <Link
                          to="/dashboard/settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors cursor-pointer"
                        >
                          <Settings className="w-4 h-4 text-slate-400" />
                          Account Settings
                        </Link>
                        <div className="border-t border-slate-100 dark:border-dark-600 mt-1 pt-1">
                          <button
                            type="button"
                            onClick={() => { setProfileOpen(false); handleLogout() }}
                            className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8 min-h-full">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </div>
        </main>

        {/* Dashboard Footer - Fixed at bottom */}
        <footer className="border-t border-slate-200 dark:border-dark-600 px-8 py-3 bg-surface-card dark:bg-dark-800 flex-shrink-0">
            <div className="flex flex-col md:flex-row items-center justify-between gap-2">
              <p className="text-xs text-slate-400 dark:text-slate-500">
                © 2026 CAS Learning Management System. All rights reserved.
              </p>
              <div className="flex items-center gap-4">
                <Link to="/team" className="text-xs text-slate-400 dark:text-slate-500 hover:text-primary-600 transition-colors">Developed by CAS Dev Team</Link>
                <a href="#" className="text-xs text-slate-400 dark:text-slate-500 hover:text-primary-600 transition-colors">Privacy Policy</a>
                <a href="#" className="text-xs text-slate-400 dark:text-slate-500 hover:text-primary-600 transition-colors">Terms</a>
              </div>
            </div>
        </footer>
      </div>
    </div>
  )
}

function getPageTitle(pathname: string): string {
  const titles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/dashboard/admin': 'Admin Dashboard',
    '/dashboard/teacher': 'Teacher Dashboard',
    '/dashboard/student': 'Student Dashboard',
    '/dashboard/courses': 'Subjects',
    '/dashboard/students': 'Students',
    '/dashboard/messages': 'Messages',
    '/dashboard/calendar': 'Calendar',
    '/dashboard/attendance': 'Attendance',
    '/dashboard/enrollments': 'Enrollments',
    '/dashboard/instructors': 'Instructors',
    '/dashboard/settings': 'Settings',
    '/dashboard/grades': 'Grades',
    '/dashboard/my-courses': 'My Subjects',
    '/dashboard/assessments': 'Assessments',
  }
  return titles[pathname] || 'Dashboard'
}
