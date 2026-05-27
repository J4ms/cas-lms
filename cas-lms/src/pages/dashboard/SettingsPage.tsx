import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Sun, Moon, Monitor, Save, Loader2, Check, Camera } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { getGradeWeights, resolveAvatarUrl, updateGradeWeight, updateUser, uploadAvatar } from '../../services/api'

interface GradeWeightRow {
  id: number
  levelType: 'basic' | 'shs'
  gradeLevel: number
  periodKey: string
  weight: number
}

export default function SettingsPage() {
  const { user, login, updateAvatar } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'appearance' | 'grading'>('profile')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  const [avatarVersion, setAvatarVersion] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Profile form
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')

  // Password form
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  const handleSaveProfile = async () => {
    if (!user) return
    setSaving(true)
    try {
      await updateUser(user.id, { name, email })
      const updatedUser = { ...user, name, email }
      localStorage.setItem('cas-user', JSON.stringify(updatedUser))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Failed to save profile:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setAvatarError('')
    setUploadingAvatar(true)
    try {
      const { avatarUrl } = await uploadAvatar(user.id, file)
      updateAvatar(avatarUrl)
      setAvatarVersion(v => v + 1)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
        || 'Failed to upload photo. Check that XAMPP is running and try again.'
      setAvatarError(msg)
      console.error('Avatar upload failed:', err)
    } finally {
      setUploadingAvatar(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleChangePassword = async () => {
    setPasswordError('')
    setPasswordSuccess('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all fields')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }
    if (!user) return

    setSaving(true)
    try {
      // Verify current password by trying to login
      await login(user.email, currentPassword)
      await updateUser(user.id, { password: newPassword })
      setPasswordSuccess('Password updated successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      setPasswordError('Current password is incorrect')
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'profile' as const, label: 'Profile', icon: User },
    { id: 'password' as const, label: 'Password', icon: Lock },
    { id: 'appearance' as const, label: 'Appearance', icon: Sun },
  ]

  const isAdmin = user?.role === 'admin'
  const visibleTabs = isAdmin ? [...tabs, { id: 'grading' as const, label: 'Grading', icon: Monitor }] : tabs

  // Grading weights editor (admin)
  const [weights, setWeights] = useState<GradeWeightRow[]>([])
  const [weightsLoading, setWeightsLoading] = useState(false)
  const [weightsSaving, setWeightsSaving] = useState(false)
  const [weightsError, setWeightsError] = useState('')

  useEffect(() => {
    async function load() {
      if (!isAdmin || activeTab !== 'grading') return
      setWeightsError('')
      setWeightsLoading(true)
      try {
        const res = await getGradeWeights()
        setWeights(res.data)
      } catch (e) {
        console.error(e)
        setWeightsError('Failed to load grade weights. Make sure XAMPP backend is updated.')
      } finally {
        setWeightsLoading(false)
      }
    }
    load()
  }, [activeTab, isAdmin])

  const basicByGrade = useMemo(() => {
    const out: Record<number, Record<string, GradeWeightRow>> = {}
    for (const row of weights.filter((w) => w.levelType === 'basic')) {
      out[row.gradeLevel] ||= {}
      out[row.gradeLevel][row.periodKey] = row
    }
    return out
  }, [weights])

  const shsByGrade = useMemo(() => {
    const out: Record<number, Record<string, GradeWeightRow>> = {}
    for (const row of weights.filter((w) => w.levelType === 'shs')) {
      out[row.gradeLevel] ||= {}
      out[row.gradeLevel][row.periodKey] = row
    }
    return out
  }, [weights])

  const setWeightDraft = (id: number, nextWeight: number) => {
    setWeights((prev) => prev.map((w) => (w.id === id ? { ...w, weight: nextWeight } : w)))
  }

  const saveWeights = async () => {
    setWeightsError('')
    setWeightsSaving(true)
    try {
      // validate each grade sums to 100
      for (let g = 1; g <= 10; g++) {
        const r = basicByGrade[g]
        if (!r) continue
        const sum = ['q1', 'q2', 'q3', 'q4'].reduce((s, k) => s + (r[k]?.weight || 0), 0)
        if (Math.round(sum) !== 100) {
          throw new Error(`Grade ${g} quarters must total 100%. Currently ${sum}%.`)
        }
      }
      for (const g of [11, 12]) {
        const r = shsByGrade[g]
        if (!r) continue
        const sum = ['prelim', 'midterm', 'semis', 'finals'].reduce((s, k) => s + (r[k]?.weight || 0), 0)
        if (Math.round(sum) !== 100) {
          throw new Error(`Grade ${g} terms must total 100%. Currently ${sum}%.`)
        }
      }

      // persist all rows (simple + reliable)
      for (const row of weights) {
        await updateGradeWeight(row.id, Number(row.weight))
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      const msg = (e as Error)?.message || 'Failed to save grade weights'
      setWeightsError(msg)
    } finally {
      setWeightsSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Settings</h2>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Manage your account preferences</p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-1 bg-slate-100 dark:bg-dark-700 p-1 rounded-xl w-fit"
      >
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-white dark:bg-dark-600 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-surface-card dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-dark-600 p-6"
      >
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">Profile Information</h3>
              <p className="text-sm text-slate-400 dark:text-slate-500">Update your personal details</p>
            </div>

            {avatarError && (
              <p className="text-xs text-red-600 dark:text-red-400">{avatarError}</p>
            )}
            <div className="flex items-center gap-4 mb-6">
              {/* Avatar with upload button */}
              <div className="relative group">
                {user?.avatar ? (
                  <img
                    src={(() => {
                      const src = resolveAvatarUrl(user.avatar)!
                      return `${src}${src.includes('?') ? '&' : '?'}v=${avatarVersion}`
                    })()}
                    alt={name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-slate-200 dark:border-dark-600"
                  />
                ) : (
                  <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center border-2 border-slate-200 dark:border-dark-600">
                    <span className="text-xl font-bold text-primary-700 dark:text-primary-300">
                      {name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                {/* Camera overlay */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Change avatar"
                >
                  {uploadingAvatar
                    ? <Loader2 className="w-5 h-5 text-white animate-spin" />
                    : <Camera className="w-5 h-5 text-white" />
                  }
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{name}</p>
                <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
                <p className="text-xs text-slate-400 mt-0.5">Click photo to change</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-dark-500 dark:bg-dark-700 dark:text-white rounded-xl text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-dark-500 dark:bg-dark-700 dark:text-white rounded-xl text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        )}

        {activeTab === 'grading' && isAdmin && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">Grading Weights</h3>
              <p className="text-sm text-slate-400 dark:text-slate-500">
                Edit the percentage per quarter (Grades 1–10) and per term (Grades 11–12). Each grade must total 100%.
              </p>
            </div>

            {weightsError && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg">
                {weightsError}
              </div>
            )}

            {weightsLoading ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
              </div>
            ) : (
              <div className="space-y-8">
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">Grades 1–10 (Quarters)</h4>
                  <div className="overflow-x-auto border border-slate-200 dark:border-dark-600 rounded-xl">
                    <table className="w-full min-w-[720px]">
                      <thead className="bg-slate-50 dark:bg-dark-700/50 border-b border-slate-200 dark:border-dark-600">
                        <tr>
                          <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3">Grade</th>
                          {['Q1', 'Q2', 'Q3', 'Q4'].map((q) => (
                            <th key={q} className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3">{q} (%)</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-dark-600">
                        {Array.from({ length: 10 }, (_, i) => i + 1).map((g) => {
                          const row = basicByGrade[g] || {}
                          return (
                            <tr key={g}>
                              <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200 font-medium">Grade {g}</td>
                              {(['q1', 'q2', 'q3', 'q4'] as const).map((k) => (
                                <td key={k} className="px-4 py-3">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={row[k]?.weight ?? 0}
                                    onChange={(e) => row[k] && setWeightDraft(row[k].id, Number(e.target.value))}
                                    className="w-24 px-3 py-2 rounded-lg border border-slate-200 dark:border-dark-500 bg-white dark:bg-dark-700 text-sm"
                                  />
                                </td>
                              ))}
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">Grades 11–12 (Terms, 2 Semesters)</h4>
                  <p className="text-xs text-slate-400 mb-3">
                    These term weights apply to both semesters (1st and 2nd). Prelim/Midterm/Semis/Finals must total 100%.
                  </p>
                  <div className="overflow-x-auto border border-slate-200 dark:border-dark-600 rounded-xl">
                    <table className="w-full min-w-[720px]">
                      <thead className="bg-slate-50 dark:bg-dark-700/50 border-b border-slate-200 dark:border-dark-600">
                        <tr>
                          <th className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3">Grade</th>
                          {['Prelim', 'Midterm', 'Semis', 'Finals'].map((t) => (
                            <th key={t} className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 px-4 py-3">{t} (%)</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-dark-600">
                        {[11, 12].map((g) => {
                          const row = shsByGrade[g] || {}
                          return (
                            <tr key={g}>
                              <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200 font-medium">Grade {g}</td>
                              {(['prelim', 'midterm', 'semis', 'finals'] as const).map((k) => (
                                <td key={k} className="px-4 py-3">
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={row[k]?.weight ?? 0}
                                    onChange={(e) => row[k] && setWeightDraft(row[k].id, Number(e.target.value))}
                                    className="w-24 px-3 py-2 rounded-lg border border-slate-200 dark:border-dark-500 bg-white dark:bg-dark-700 text-sm"
                                  />
                                </td>
                              ))}
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <button
                  onClick={saveWeights}
                  disabled={weightsSaving}
                  className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
                >
                  {weightsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {saved ? 'Saved!' : 'Save Weights'}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'password' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">Change Password</h3>
              <p className="text-sm text-slate-400 dark:text-slate-500">Update your password to keep your account secure</p>
            </div>

            {passwordError && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg">
                {passwordError}
              </div>
            )}
            {passwordSuccess && (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-sm px-4 py-3 rounded-lg">
                {passwordSuccess}
              </div>
            )}

            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-dark-500 dark:bg-dark-700 dark:text-white rounded-xl text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-dark-500 dark:bg-dark-700 dark:text-white rounded-xl text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-dark-500 dark:bg-dark-700 dark:text-white rounded-xl text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            <button
              onClick={handleChangePassword}
              disabled={saving}
              className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Update Password
            </button>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">Appearance</h3>
              <p className="text-sm text-slate-400 dark:text-slate-500">Customize how CAS LMS looks for you</p>
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-lg">
              <button
                onClick={() => { if (theme === 'dark') toggleTheme() }}
                className={`p-4 rounded-xl border-2 transition-all ${
                  theme === 'light' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-200 dark:border-dark-500 hover:border-gray-300'
                }`}
              >
                <Sun className={`w-6 h-6 mx-auto mb-2 ${theme === 'light' ? 'text-primary-600' : 'text-slate-400'}`} />
                <p className={`text-xs font-medium ${theme === 'light' ? 'text-primary-700 dark:text-primary-300' : 'text-slate-500 dark:text-slate-400'}`}>Light</p>
              </button>
              <button
                onClick={() => { if (theme === 'light') toggleTheme() }}
                className={`p-4 rounded-xl border-2 transition-all ${
                  theme === 'dark' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-200 dark:border-dark-500 hover:border-gray-300'
                }`}
              >
                <Moon className={`w-6 h-6 mx-auto mb-2 ${theme === 'dark' ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'}`} />
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-primary-700 dark:text-primary-300' : 'text-slate-500 dark:text-slate-400'}`}>Dark</p>
              </button>
              <button
                className="p-4 rounded-xl border-2 border-slate-200 dark:border-dark-500 hover:border-gray-300 opacity-50 cursor-not-allowed"
              >
                <Monitor className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">System</p>
              </button>
            </div>

            <p className="text-xs text-slate-400 dark:text-slate-500">
              Current theme: <span className="font-medium capitalize text-slate-600 dark:text-slate-300">{theme}</span>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  )
}
