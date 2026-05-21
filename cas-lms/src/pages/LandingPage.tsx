import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, BookOpen, Users, Award, ChevronDown,
  BarChart3, Shield, Zap, Globe, Mail, Phone, MapPin, Sun, Moon, Star,
  LayoutDashboard, LogOut, Settings,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { resolveAvatarUrl } from '../services/api'
import { useState } from 'react'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}
const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
}
const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
}

const programs = [
  { name: 'Science, Technology, Engineering & Mathematics', code: 'STEM', students: 412, level: 'Senior High School', duration: '2 years' },
  { name: 'Accountancy, Business & Management', code: 'ABM', students: 298, level: 'Senior High School', duration: '2 years' },
  { name: 'Humanities & Social Sciences', code: 'HUMSS', students: 245, level: 'Senior High School', duration: '2 years' },
  { name: 'General Academic Strand', code: 'GAS', students: 187, level: 'Senior High School', duration: '2 years' },
  { name: 'Junior High School Program', code: 'JHS', students: 634, level: 'Grades 7–10', duration: '4 years' },
  { name: 'Elementary Program', code: 'ELEM', students: 521, level: 'Grades 1–6', duration: '6 years' },
]

const testimonials = [
  {
    name: 'Maria Santos',
    role: 'Grade 12 — STEM Student',
    text: 'The CAS LMS made it so easy to keep track of all my subjects, deadlines, and grades in one place. I never miss a submission anymore.',
    rating: 5,
  },
  {
    name: 'Mr. James Reyes',
    role: 'Science & Math Instructor',
    text: 'Managing my classes, uploading lessons, and monitoring student progress used to take hours. Now it takes minutes. This platform is a game changer for our school.',
    rating: 5,
  },
  {
    name: 'Sofia Lim',
    role: 'Grade 11 — ABM Student',
    text: 'I love being able to check my grades and messages from my phone. The mobile app is super smooth and easy to use even on slow internet.',
    rating: 5,
  },
]

const faqs = [
  {
    q: 'Who can use the CAS Learning Management System?',
    a: 'The system is available to all enrolled students, faculty members, and administrative staff of Clarice Angels School. Access is role-based — students, teachers, and admins each have their own dashboard.',
  },
  {
    q: 'How do I enroll in a subject?',
    a: 'Students can enroll using a join code provided by their instructor, or through the Enrollments section of their dashboard. Contact your class adviser if you need assistance.',
  },
  {
    q: 'Can I access the LMS on my phone?',
    a: 'Yes! The CAS LMS has a dedicated mobile app available through Expo Go. Download it and log in with your school credentials to access everything on the go.',
  },
  {
    q: 'How are grades computed and released?',
    a: 'Grades are entered by your subject teachers and are visible in your Grades dashboard as soon as they are published. Assessment scores are automatically computed after submission.',
  },
  {
    q: 'What should I do if I forget my password?',
    a: 'Use the "Forgot Password" link on the login page to reset your password. If you continue to have trouble, contact the school registrar or IT support.',
  },
  {
    q: 'Is my personal data safe on this platform?',
    a: 'Yes. The CAS LMS uses role-based access control and secure data handling practices. Only authorized personnel can view student records and personal information.',
  },
]

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-900 bg-mesh-light dark:bg-mesh-dark text-slate-900 dark:text-white overflow-hidden transition-colors duration-300">

      {/* ── NAVIGATION ─────────────────────────────────────────────────────── */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-[100] flex items-center justify-between px-8 py-5 max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-gray-900 dark:text-white leading-none block">CAS</span>
            <span className="text-[10px] text-gray-400 dark:text-white/40 leading-none">Clarice Angels School</span>
          </div>
        </div>

        <div className="hidden md:flex items-center">
          <div className="flex items-center bg-slate-100 dark:bg-dark-700/60 backdrop-blur-sm rounded-full px-6 py-2 border border-slate-200 dark:border-dark-600/30">
            <a href="#home"         className="text-sm text-gray-900 dark:text-white/90 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-1 transition-colors">Home</a>
            <a href="#programs"     className="text-sm text-gray-500 dark:text-white/60 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-1 transition-colors">Programs</a>
            <a href="#features"     className="text-sm text-gray-500 dark:text-white/60 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-1 transition-colors">Features</a>
            <a href="#testimonials" className="text-sm text-gray-500 dark:text-white/60 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-1 transition-colors">Reviews</a>
            <a href="#faq"          className="text-sm text-gray-500 dark:text-white/60 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-1 transition-colors">FAQ</a>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2 text-gray-500 dark:text-white/60 hover:text-primary-600 dark:hover:text-primary-400 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {isAuthenticated && user ? (
            /* ── Logged-in user dropdown ── */
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(v => !v)}
                className="flex items-center gap-2.5 bg-gray-100 dark:bg-dark-700/60 border border-gray-200 dark:border-dark-500/30 rounded-full pl-2 pr-3 py-1.5 hover:border-primary-400 dark:hover:border-primary-500 transition-all cursor-pointer"
              >
                <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center overflow-hidden">
                  {user.avatar
                    ? <img src={resolveAvatarUrl(user.avatar)} alt={user.name} className="w-full h-full object-cover" />
                    : <span className="text-xs font-bold text-primary-700 dark:text-primary-300">{user.name.charAt(0)}</span>
                  }
                </div>
                <span className="text-sm font-medium text-gray-800 dark:text-white/80 max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      onClick={() => setUserMenuOpen(false)}
                      className="fixed inset-0 z-[100] cursor-default"
                      aria-hidden
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 mt-2 w-56 bg-surface-card dark:bg-dark-800 border border-slate-200 dark:border-dark-600 rounded-2xl shadow-xl z-[110] overflow-hidden pointer-events-auto"
                    >
                      {/* User info */}
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-dark-600">
                        <p className="text-sm font-semibold text-gray-800 dark:text-slate-100 truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{user.role}</p>
                        {(user.studentId || user.employeeId) && (
                          <p className="text-[10px] text-primary-600 dark:text-primary-400 font-mono font-semibold mt-0.5">
                            {user.studentId || user.employeeId}
                          </p>
                        )}
                      </div>
                      {/* Actions */}
                      <div className="py-1">
                        <Link
                          to={`/dashboard/${user.role}`}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" />
                          Go to Dashboard
                        </Link>
                        <Link
                          to="/dashboard/settings"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors cursor-pointer"
                        >
                          <Settings className="w-4 h-4 text-slate-400" />
                          Settings
                        </Link>
                        <div className="border-t border-slate-200 dark:border-dark-600 mt-1 pt-1">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors cursor-pointer"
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
          ) : (
            /* ── Not logged in ── */
            <Link
              to="/login"
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-white/80 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              <Users className="w-4 h-4" />
              Sign In
            </Link>
          )}
        </div>
      </motion.nav>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section id="home" className="relative max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-primary-200/40 dark:from-primary-900/20 via-emerald-100/20 dark:via-emerald-900/10 to-transparent rounded-full blur-3xl" />
          <motion.div animate={{ scale: [1, 1.2, 1], x: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/3 right-1/4 w-[300px] h-[300px] bg-primary-100/30 dark:bg-primary-800/10 rounded-full blur-3xl" />
        </div>

        {/* Floating badges */}
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-32 left-16 hidden lg:flex items-center gap-2 bg-surface-card dark:bg-dark-800 border border-gray-100 dark:border-dark-600 rounded-xl px-3 py-2 shadow-sm">
          <div className="w-6 h-6 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-primary-500 rounded-full" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-700 dark:text-white/70">Active Learners</p>
            <p className="text-xs font-bold text-primary-600 dark:text-primary-400">2,097+</p>
          </div>
        </motion.div>

        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute top-40 right-20 hidden lg:flex items-center gap-2 bg-surface-card dark:bg-dark-800 border border-gray-100 dark:border-dark-600 rounded-xl px-3 py-2 shadow-sm">
          <div className="w-6 h-6 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center">
            <Award className="w-3 h-3 text-amber-500" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-700 dark:text-white/70">DepEd Accredited</p>
            <p className="text-xs font-bold text-amber-600 dark:text-amber-400">Since 1998</p>
          </div>
        </motion.div>

        {/* Badge pill */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-10 flex justify-center mb-8">
          <div className="flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-700/40 rounded-full px-4 py-2">
            <BookOpen className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <span className="text-sm text-primary-700 dark:text-primary-300 font-medium">Official Learning Portal of Clarice Angels School</span>
          </div>
        </motion.div>

        {/* Heading */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
          className="relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-light tracking-tight text-gray-900 dark:text-white/90 mb-6">
            Learn, Grow &<br />
            <span className="text-primary-600 dark:text-primary-400">Excel Together</span>
          </h1>
          <p className="text-lg text-gray-500 dark:text-white/50 max-w-2xl mx-auto mb-4 leading-relaxed">
            Welcome to the Clarice Angels School Learning Management System — your all-in-one digital classroom
            for managing subjects, grades, assessments, and communication.
          </p>
          <p className="text-sm text-gray-400 dark:text-white/30 max-w-lg mx-auto mb-10">
            Serving students from Elementary to Senior High School in Mangaldan, Pangasinan.
          </p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.7 }}
            className="flex items-center justify-center gap-4">
            <Link to="/login" className="flex items-center gap-2 bg-primary-600 dark:bg-primary-500 text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-primary-700 dark:hover:bg-primary-400 hover:scale-105 transition-all duration-200 shadow-lg shadow-primary-500/20">
              Access Your Portal <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#programs" className="flex items-center gap-2 border border-gray-300 dark:border-white/20 text-gray-700 dark:text-white/80 px-6 py-3 rounded-full text-sm font-medium hover:border-primary-400 dark:hover:border-primary-500 hover:scale-105 transition-all duration-200">
              View Programs
            </a>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }}
          className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto mt-20">
          {[
            { value: '2,097+', label: 'Enrolled Students' },
            { value: '48',     label: 'Faculty Members' },
            { value: '6',      label: 'Academic Programs' },
            { value: '1998',   label: 'Year Established' },
          ].map((stat) => (
            <motion.div key={stat.label} variants={fadeInUp} className="text-center">
              <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white/90">{stat.value}</p>
              <p className="text-xs text-gray-400 dark:text-white/40 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-8 hidden md:flex items-center gap-3">
          <div className="w-8 h-8 border border-gray-300 dark:border-white/20 rounded-full flex items-center justify-center">
            <ChevronDown className="w-4 h-4 text-primary-500 dark:text-primary-400" />
          </div>
          <span className="text-xs text-gray-400 dark:text-white/40">Scroll to explore</span>
        </motion.div>
      </section>

      {/* ── ABOUT STRIP ────────────────────────────────────────────────────── */}
      <section className="bg-primary-600 dark:bg-primary-800/60 py-12">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8 text-center">
            {[
              { icon: '🏫', title: 'Our Mission', desc: 'To provide quality, values-based education that nurtures the intellectual, spiritual, and social development of every learner.' },
              { icon: '🌟', title: 'Our Vision', desc: 'A community of lifelong learners guided by faith, excellence, and service — ready to lead and transform society.' },
              { icon: '✝️', title: 'Our Core Values', desc: 'Faith, Excellence, Integrity, Compassion, and Service — the pillars that define every Clarice Angels student.' },
            ].map((item) => (
              <motion.div key={item.title} variants={fadeInUp} className="text-white">
                <div className="text-3xl mb-3">{item.icon}</div>
                <h3 className="text-base font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── PROGRAMS ───────────────────────────────────────────────────────── */}
      <section id="programs" className="relative max-w-7xl mx-auto px-8 py-24">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} className="text-center mb-16">
          <motion.p variants={fadeInUp} className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">Academic Programs</motion.p>
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-light text-gray-900 dark:text-white/90 mb-4">
            Programs Offered at CAS
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-gray-500 dark:text-white/40 max-w-lg mx-auto">
            From Elementary to Senior High School, Clarice Angels School offers DepEd-aligned programs
            designed to prepare students for college and beyond.
          </motion.p>
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((program) => (
            <motion.div key={program.code} variants={scaleIn} whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="bg-gray-50 dark:bg-dark-700/40 backdrop-blur-sm border border-gray-200 dark:border-dark-500/30 rounded-2xl p-6 hover:border-primary-300 dark:hover:border-primary-500/40 transition-all duration-300 cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-600/20 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2.5 py-1 rounded-full">{program.code}</span>
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white/90 mb-1 leading-snug">{program.name}</h3>
              <p className="text-xs text-gray-400 dark:text-white/40 mb-4">{program.level} · {program.duration}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 dark:text-white/50">
                  <Users className="w-3 h-3 inline mr-1" />{program.students} students enrolled
                </span>
                <ArrowRight className="w-4 h-4 text-primary-500 dark:text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mt-10">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors">
            View all subjects in your dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────────────── */}
      <section id="features" className="relative max-w-7xl mx-auto px-8 py-24">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} className="text-center mb-16">
          <motion.p variants={fadeInUp} className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">Platform Features</motion.p>
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-light text-gray-900 dark:text-white/90 mb-4">
            Everything Your School Needs
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-gray-500 dark:text-white/40 max-w-lg mx-auto">
            The CAS LMS is built specifically for Clarice Angels School — covering every role from student to administrator.
          </motion.p>
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: Users,    title: 'Role-Based Dashboards',    desc: 'Separate, tailored dashboards for Admins, Teachers, and Students — each with the exact tools they need.',          color: 'text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-600/20' },
            { icon: BookOpen, title: 'Subject Management', desc: 'Teachers can create subjects, upload lessons, set assessments, and track student progress all in one place.', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-600/20' },
            { icon: BarChart3, title: 'Grades & Performance',    desc: 'Real-time grade records per term and quarter. Students see their scores instantly after assessments are graded.', color: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-600/20' },
            { icon: Shield,   title: 'Secure Student Records',   desc: 'Student data, grades, and personal information are protected with role-based access control.',                    color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-600/20' },
            { icon: Zap,      title: 'Announcements & Alerts',   desc: 'School-wide announcements, class notifications, and real-time messaging between students and teachers.',          color: 'text-pink-600 dark:text-pink-400 bg-pink-100 dark:bg-pink-600/20' },
            { icon: Globe,    title: 'Web & Mobile Access',      desc: 'Access the LMS from any browser or download the mobile app — learning never stops, even outside school.',         color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-600/20' },
          ].map((feature) => (
            <motion.div key={feature.title} variants={scaleIn} whileHover={{ y: -3 }}
              className="bg-gray-50 dark:bg-dark-700/40 backdrop-blur-sm border border-gray-200 dark:border-dark-500/30 rounded-2xl p-8 hover:border-primary-300 dark:hover:border-primary-500/30 transition-all duration-300">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${feature.color}`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white/90 mb-3">{feature.title}</h3>
              <p className="text-sm text-gray-500 dark:text-white/40 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── TESTIMONIALS ───────────────────────────────────────────────────── */}
      <section id="testimonials" className="relative max-w-7xl mx-auto px-8 py-24">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} className="text-center mb-16">
          <motion.p variants={fadeInUp} className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">Testimonials</motion.p>
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-light text-gray-900 dark:text-white/90 mb-4">
            Voices from Our Community
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-gray-500 dark:text-white/40 max-w-lg mx-auto">
            Hear from the students and teachers of Clarice Angels School who use the LMS every day.
          </motion.p>
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}
          className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <motion.div key={t.name} variants={fadeInUp}
              className="bg-gray-50 dark:bg-dark-700/40 backdrop-blur-sm border border-gray-200 dark:border-dark-500/30 rounded-2xl p-8 flex flex-col">
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-gray-600 dark:text-white/60 leading-relaxed mb-6 flex-1">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-600/30 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-700 dark:text-primary-300">{t.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white/80">{t.name}</p>
                  <p className="text-xs text-gray-400 dark:text-white/40">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────────────────── */}
      <section id="faq" className="relative max-w-3xl mx-auto px-8 py-24">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} className="text-center mb-16">
          <motion.p variants={fadeInUp} className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-3">FAQ</motion.p>
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-light text-gray-900 dark:text-white/90 mb-4">
            Frequently Asked Questions
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-gray-500 dark:text-white/40">
            Common questions from students, parents, and faculty about the CAS LMS.
          </motion.p>
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div key={i} variants={fadeInUp}
              className="bg-gray-50 dark:bg-dark-700/40 backdrop-blur-sm border border-gray-200 dark:border-dark-500/30 rounded-xl overflow-hidden">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left gap-4">
                <span className="text-sm font-medium text-gray-800 dark:text-white/80">{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 dark:text-white/40 flex-shrink-0 transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              <motion.div initial={false} animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                <p className="px-5 pb-5 text-sm text-gray-500 dark:text-white/40 leading-relaxed">{faq.a}</p>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── CTA BANNER ─────────────────────────────────────────────────────── */}
      <section className="relative max-w-7xl mx-auto px-8 py-24">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="bg-gradient-to-br from-primary-600 to-primary-800 dark:from-primary-800 dark:to-dark-700 rounded-3xl p-12 md:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="relative z-10">
            <p className="text-xs font-semibold text-primary-200 uppercase tracking-widest mb-4">Get Started Today</p>
            <h2 className="text-3xl md:text-4xl font-light text-white mb-4">
              Your Classroom is Waiting
            </h2>
            <p className="text-white/70 max-w-md mx-auto mb-8 text-sm leading-relaxed">
              Log in with your Clarice Angels School credentials to access your subjects, grades, messages, and more — all in one place.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link to="/login" className="inline-flex items-center gap-2 bg-white text-primary-700 px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-primary-50 hover:scale-105 transition-all duration-200 shadow-lg">
                Sign In to Your Portal <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#faq" className="inline-flex items-center gap-2 border border-white/30 text-white px-6 py-3.5 rounded-full text-sm font-medium hover:border-white/60 hover:scale-105 transition-all duration-200">
                Need Help?
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-200 dark:border-dark-500/30 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">

            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-white" />
                </div>
                <div>
                  <span className="text-base font-bold text-gray-900 dark:text-white block leading-none">CAS LMS</span>
                  <span className="text-[10px] text-gray-400 dark:text-white/40">Clarice Angels School</span>
                </div>
              </div>
              <p className="text-sm text-gray-500 dark:text-white/40 leading-relaxed mb-4">
                The official Learning Management System of Clarice Angels School — empowering students, teachers, and administrators since 2026.
              </p>
              <div className="flex items-center gap-2">
                <a href="mailto:info@clariceangels.edu.ph" className="w-8 h-8 bg-gray-100 dark:bg-dark-600 rounded-lg flex items-center justify-center text-gray-400 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-dark-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </a>
                <a href="tel:+63289001234" className="w-8 h-8 bg-gray-100 dark:bg-dark-600 rounded-lg flex items-center justify-center text-gray-400 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-dark-500 transition-colors">
                  <Phone className="w-4 h-4" />
                </a>
                <a href="#" className="w-8 h-8 bg-gray-100 dark:bg-dark-600 rounded-lg flex items-center justify-center text-gray-400 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-dark-500 transition-colors">
                  <Globe className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white/80 mb-4">Quick Links</h4>
              <ul className="space-y-2.5">
                <li><a href="#home"         className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Home</a></li>
                <li><a href="#programs"     className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Academic Programs</a></li>
                <li><a href="#features"     className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Platform Features</a></li>
                <li><a href="#testimonials" className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Testimonials</a></li>
                <li><a href="#faq"          className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">FAQ</a></li>
                <li><Link to="/login"       className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Student / Staff Login</Link></li>
              </ul>
            </div>

            {/* School Info */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white/80 mb-4">School Information</h4>
              <ul className="space-y-2.5">
                <li><a href="#" className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">About CAS</a></li>
                <li><a href="#" className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">School Calendar</a></li>
                <li><a href="#" className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Enrollment Guidelines</a></li>
                <li><a href="#" className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Student Handbook</a></li>
                <li><a href="#" className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-sm text-gray-500 dark:text-white/40 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Terms of Use</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white/80 mb-4">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm text-gray-500 dark:text-white/40">
                  <MapPin className="w-4 h-4 text-primary-500 dark:text-primary-400 mt-0.5 flex-shrink-0" />
                  <span>Salay, Mangaldan,<br />Pangasinan</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-500 dark:text-white/40">
                  <Phone className="w-4 h-4 text-primary-500 dark:text-primary-400 flex-shrink-0" />
                  <span>(02) 8900-1234</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-500 dark:text-white/40">
                  <Mail className="w-4 h-4 text-primary-500 dark:text-primary-400 flex-shrink-0" />
                  <span>info@clariceangels.edu.ph</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-500 dark:text-white/40">
                  <Globe className="w-4 h-4 text-primary-500 dark:text-primary-400 flex-shrink-0" />
                  <span>www.clariceangels.edu.ph</span>
                </li>
              </ul>
              <div className="mt-4 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-100 dark:border-primary-800/30">
                <p className="text-xs font-semibold text-primary-700 dark:text-primary-400 mb-1">Office Hours</p>
                <p className="text-xs text-gray-500 dark:text-white/40">Mon – Fri: 7:00 AM – 5:00 PM</p>
                <p className="text-xs text-gray-500 dark:text-white/40">Saturday: 8:00 AM – 12:00 PM</p>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-gray-200 dark:border-dark-500/30 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-400 dark:text-white/30">
              © 2026 Clarice Angels School. All rights reserved. | DepEd Accredited Institution
            </p>
            <div className="flex items-center gap-6">
              <Link to="/team" className="text-xs text-gray-400 dark:text-white/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Meet the Developers</Link>
              <a href="#" className="text-xs text-gray-400 dark:text-white/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Privacy Policy</a>
              <a href="#" className="text-xs text-gray-400 dark:text-white/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Terms of Use</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
