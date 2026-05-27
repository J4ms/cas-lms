import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ClipboardList, Loader2, X, CheckCircle, Clock, Upload, FileText, Paperclip } from 'lucide-react'
import {
  getEnrollments, getAssessmentsByCourse,
  getAssessmentSubmissionsByStudent, createAssessmentSubmission,
} from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeSync } from '../../context/RealtimeSyncContext'

interface Assessment {
  id: number; courseId: number; title: string; description: string
  type: string; maxScore: number; dueDate: string; guideFile?: string
  questions?: Question[]
}
interface Question {
  id: string; type: 'multiple_choice' | 'identification' | 'select_multiple'
  question: string; options?: string[]; correctAnswer?: string
  correctAnswers?: string[]; points: number
}
interface Submission {
  id: number; assessmentId: number; studentId: number
  score: number | null; submittedAt: string
  fileName?: string; fileNote?: string
  answers?: Record<string, unknown> | null
}

export default function AssessmentsPage() {
  const { user } = useAuth()
  const { syncVersion } = useRealtimeSync()
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)

  // Quiz / Exam modal
  const [showTakeModal, setShowTakeModal] = useState(false)
  const [currentAssessment, setCurrentAssessment] = useState<Assessment | null>(null)
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ score: number; max: number } | null>(null)

  // Activity submission modal
  const [showActivityModal, setShowActivityModal] = useState(false)
  const [activityAssessment, setActivityAssessment] = useState<Assessment | null>(null)
  const [activityFile, setActivityFile] = useState<File | null>(null)
  const [activityNote, setActivityNote] = useState('')
  const [submittingActivity, setSubmittingActivity] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { fetchData() }, [user, syncVersion])

  const fetchData = async () => {
    if (!user) return
    try {
      const enrollRes = await getEnrollments()
      const myEnrollments = enrollRes.data.filter(
        (e: { studentId: number; status: string }) =>
          Number(e.studentId) === Number(user.id) && e.status === 'Active',
      )
      const courseIds: number[] = Array.from(
        new Set<number>(myEnrollments.map((e: { courseId: number }) => Number(e.courseId))),
      )
      const allAssessments: Assessment[] = []
      for (const cid of courseIds) {
        const res = await getAssessmentsByCourse(cid)
        allAssessments.push(...res.data)
      }
      const normalized = allAssessments.map((a) => ({
        ...a,
        questions: Array.isArray(a.questions) ? a.questions : [],
      }))
      setAssessments(normalized)
      const subsRes = await getAssessmentSubmissionsByStudent(user.id)
      setSubmissions(subsRes.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const isSubmitted = (id: number) =>
    submissions.some((s) => Number(s.assessmentId) === Number(id))
  const getSubmission = (id: number) =>
    submissions.find((s) => Number(s.assessmentId) === Number(id))

  const submissionFileName = (sub?: Submission) => {
    if (!sub) return ''
    if (sub.fileName) return sub.fileName
    const answers = sub.answers as { fileName?: string } | undefined
    return answers?.fileName || ''
  }

  // ── Quiz / Exam ──────────────────────────────────────────────────────────
  const startAssessment = (a: Assessment) => {
    setCurrentAssessment(a); setAnswers({}); setResult(null); setShowTakeModal(true)
  }

  const handleSubmitQuiz = async () => {
    if (!currentAssessment || !user) return
    setSubmitting(true)
    try {
      let score = 0
      const questions = currentAssessment.questions || []
      questions.forEach(q => {
        const answer = answers[q.id]
        if (q.type === 'multiple_choice' || q.type === 'identification') {
          if (typeof answer === 'string' && answer.toLowerCase().trim() === (q.correctAnswer || '').toLowerCase().trim())
            score += q.points
        } else if (q.type === 'select_multiple') {
          const correct = q.correctAnswers || []
          const selected = (answer as string[]) || []
          if (correct.length === selected.length && correct.every(c => selected.includes(c)))
            score += q.points
        }
      })
      await createAssessmentSubmission({
        assessmentId: currentAssessment.id, studentId: user.id,
        answers, score,
        submittedAt: new Date().toISOString().split('T')[0],
        gradedAt: new Date().toISOString().split('T')[0],
        autoGraded: true,
      })
      setResult({ score, max: currentAssessment.maxScore })
      fetchData()
    } catch (err) { console.error(err) }
    finally { setSubmitting(false) }
  }

  const toggleMultiAnswer = (qId: string, option: string) => {
    const current = (answers[qId] as string[]) || []
    setAnswers({
      ...answers,
      [qId]: current.includes(option) ? current.filter(o => o !== option) : [...current, option],
    })
  }

  // ── Activity ─────────────────────────────────────────────────────────────
  const openActivity = (a: Assessment) => {
    setActivityAssessment(a); setActivityFile(null); setActivityNote(''); setShowActivityModal(true)
  }

  const handleSubmitActivity = async () => {
    if (!activityAssessment || !user) return
    setSubmittingActivity(true)
    try {
      await createAssessmentSubmission({
        assessmentId: activityAssessment.id,
        studentId: user.id,
        answers: {
          fileName: activityFile?.name || '',
          fileNote: activityNote,
        },
        score: 0,
        submittedAt: new Date().toISOString().split('T')[0],
        gradedAt: null,
        autoGraded: false,
      })
      setShowActivityModal(false)
      fetchData()
    } catch (err) { console.error(err) }
    finally { setSubmittingActivity(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
    </div>
  )

  const quizExam = assessments.filter(a => a.type === 'quiz' || a.type === 'exam')
  const activities = assessments.filter(a => a.type === 'activity' || a.type === 'assignment')

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Assessments</h2>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
          Quizzes &amp; exams are answered online. Activities require a file submission.
        </p>
      </motion.div>

      {/* ── Activities / Assignments ─────────────────────────────────────── */}
      {activities.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Activities &amp; Assignments
          </h3>
          <div className="space-y-3">
            {activities.map((a, i) => {
              const submitted = isSubmitted(a.id)
              const sub = getSubmission(a.id)
              return (
                <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-surface-card dark:bg-dark-800 rounded-2xl p-5 border border-slate-200 dark:border-dark-600">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Paperclip className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{a.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Due: {a.dueDate} · Max: {a.maxScore} pts
                        </p>
                        {a.description && (
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                            {a.description}
                          </p>
                        )}
                        {a.guideFile && (
                          <div className="flex items-center gap-1.5 mt-2 text-xs text-primary-600 dark:text-primary-400">
                            <FileText className="w-3 h-3" />
                            <span>Guide: {a.guideFile}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 flex-shrink-0 capitalize">
                      {a.type}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    {submitted ? (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                          Submitted
                        </span>
                        {submissionFileName(sub) && (
                          <span className="text-xs text-slate-400 ml-1">— {submissionFileName(sub)}</span>
                        )}
                        {sub?.score != null ? (
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 ml-2">
                            {sub.score}/{a.maxScore}
                          </span>
                        ) : (
                          <span className="text-xs text-amber-500 ml-2">Awaiting grade</span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="w-3 h-3" /> Not yet submitted
                      </div>
                    )}
                    {!submitted && (
                      <button onClick={() => openActivity(a)}
                        className="flex items-center gap-1.5 bg-violet-600 text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-violet-700 transition-colors">
                        <Upload className="w-3 h-3" /> Submit File
                      </button>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Quizzes & Exams ──────────────────────────────────────────────── */}
      {quizExam.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Quizzes &amp; Exams
          </h3>
          <div className="space-y-3">
            {quizExam.map((a, i) => {
              const submitted = isSubmitted(a.id)
              const sub = getSubmission(a.id)
              return (
                <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-surface-card dark:bg-dark-800 rounded-2xl p-5 border border-slate-200 dark:border-dark-600">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${a.type === 'exam' ? 'bg-red-50 dark:bg-red-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
                        <ClipboardList className={`w-5 h-5 ${a.type === 'exam' ? 'text-red-500' : 'text-amber-500'}`} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{a.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                          {(a.questions || []).length} questions · Max: {a.maxScore} pts · Due: {a.dueDate}
                        </p>
                        {a.description && (
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{a.description}</p>
                        )}
                      </div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0 capitalize ${a.type === 'exam' ? 'bg-red-50 dark:bg-red-900/20 text-red-600' : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600'}`}>
                      {a.type}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    {submitted ? (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">Submitted</span>
                        {sub?.score != null && (
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 ml-2">
                            {sub.score}/{a.maxScore}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock className="w-3 h-3" /> Not yet submitted
                      </div>
                    )}
                    {!submitted && (
                      <button onClick={() => startAssessment(a)}
                        className="bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-primary-700 transition-colors">
                        Take Assessment
                      </button>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}

      {assessments.length === 0 && (
        <div className="text-center py-16">
          <ClipboardList className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-slate-400">No assessments available yet.</p>
        </div>
      )}

      {/* ── Activity Submit Modal ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showActivityModal && activityAssessment && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowActivityModal(false)} className="fixed inset-0 bg-black/50 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-surface-card dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-dark-600 shadow-xl w-full max-w-md p-6"
                onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      {activityAssessment.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 capitalize">{activityAssessment.type} · Due {activityAssessment.dueDate}</p>
                  </div>
                  <button onClick={() => setShowActivityModal(false)} className="text-slate-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {activityAssessment.description && (
                  <div className="bg-slate-50 dark:bg-dark-700 rounded-xl p-4 mb-4">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">Instructions</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activityAssessment.description}
                    </p>
                  </div>
                )}

                {activityAssessment.guideFile && (
                  <div className="flex items-center gap-2 bg-primary-50 dark:bg-primary-900/20 rounded-xl p-3 mb-4">
                    <FileText className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    <span className="text-xs text-primary-700 dark:text-primary-300 font-medium">
                      Guide file: {activityAssessment.guideFile}
                    </span>
                  </div>
                )}

                <div className="space-y-4">
                  {/* File picker */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Attach Your Work <span className="text-red-500">*</span>
                    </label>
                    <div onClick={() => fileRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 dark:border-dark-500 rounded-xl p-6 text-center cursor-pointer hover:border-primary-400 dark:hover:border-primary-600 transition-colors">
                      {activityFile ? (
                        <div className="flex items-center justify-center gap-3">
                          <FileText className="w-8 h-8 text-primary-500" />
                          <div className="text-left">
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{activityFile.name}</p>
                            <p className="text-xs text-slate-400">{(activityFile.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                          <p className="text-sm text-slate-500 dark:text-slate-400">Click to select your file</p>
                          <p className="text-xs text-slate-400 mt-1">PDF, DOCX, PPTX, JPG, PNG, ZIP</p>
                        </>
                      )}
                    </div>
                    <input ref={fileRef} type="file" className="hidden"
                      accept=".pdf,.docx,.doc,.pptx,.ppt,.xlsx,.xls,.jpg,.jpeg,.png,.zip,.txt"
                      onChange={e => { if (e.target.files?.[0]) setActivityFile(e.target.files[0]) }} />
                  </div>

                  {/* Note */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Note to Teacher (optional)
                    </label>
                    <textarea value={activityNote} onChange={e => setActivityNote(e.target.value)} rows={3}
                      className="w-full px-3 py-2.5 border border-slate-200 dark:border-dark-500 dark:bg-dark-700 dark:text-white rounded-xl text-sm resize-none focus:outline-none focus:border-primary-500"
                      placeholder="Add a note or comment for your teacher..." />
                  </div>

                  <button onClick={handleSubmitActivity} disabled={submittingActivity || !activityFile}
                    className="w-full flex items-center justify-center gap-2 bg-violet-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 transition-colors">
                    {submittingActivity && <Loader2 className="w-4 h-4 animate-spin" />}
                    <Upload className="w-4 h-4" /> Submit Activity
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Quiz / Exam Take Modal ────────────────────────────────────────── */}
      <AnimatePresence>
        {showTakeModal && currentAssessment && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => !result && setShowTakeModal(false)} className="fixed inset-0 bg-black/50 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-surface-card dark:bg-dark-800 rounded-2xl border border-slate-200 dark:border-dark-600 shadow-xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
                onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-dark-600">
                  <div>
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">{currentAssessment.title}</h3>
                    <p className="text-xs text-slate-400">{(currentAssessment.questions || []).length} questions · {currentAssessment.maxScore} pts</p>
                  </div>
                  <button onClick={() => setShowTakeModal(false)} className="text-slate-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                  {result ? (
                    <div className="text-center py-8">
                      <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                      <h4 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">Assessment Submitted!</h4>
                      <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">{result.score} / {result.max}</p>
                      <p className="text-sm text-slate-400 mt-2">{Math.round((result.score / result.max) * 100)}% score</p>
                      <button onClick={() => setShowTakeModal(false)}
                        className="mt-6 bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700">
                        Close
                      </button>
                    </div>
                  ) : (
                    (currentAssessment.questions || []).map((q, qi) => (
                      <div key={q.id} className="bg-slate-50 dark:bg-dark-700 rounded-xl p-4">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-3">
                          <span className="text-primary-600 dark:text-primary-400 mr-2">Q{qi + 1}.</span>
                          {q.question}
                          <span className="text-xs text-slate-400 ml-1">({q.points} pts)</span>
                        </p>
                        {q.type === 'multiple_choice' && (
                          <div className="space-y-2">
                            {q.options?.map(opt => (
                              <label key={opt} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${answers[q.id] === opt ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-200 dark:border-dark-500 hover:border-gray-300'}`}>
                                <input type="radio" name={q.id} value={opt} checked={answers[q.id] === opt}
                                  onChange={() => setAnswers({ ...answers, [q.id]: opt })} className="text-primary-600" />
                                <span className="text-sm text-slate-700 dark:text-slate-300">{opt}</span>
                              </label>
                            ))}
                          </div>
                        )}
                        {q.type === 'identification' && (
                          <input type="text" value={(answers[q.id] as string) || ''}
                            onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                            className="w-full px-4 py-2.5 border border-slate-200 dark:border-dark-500 dark:bg-dark-600 dark:text-white rounded-xl text-sm focus:outline-none focus:border-primary-500"
                            placeholder="Type your answer..." />
                        )}
                        {q.type === 'select_multiple' && (
                          <div className="space-y-2">
                            <p className="text-xs text-slate-400 mb-1">Select all that apply:</p>
                            {q.options?.map(opt => (
                              <label key={opt} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${((answers[q.id] as string[]) || []).includes(opt) ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-200 dark:border-dark-500 hover:border-gray-300'}`}>
                                <input type="checkbox" checked={((answers[q.id] as string[]) || []).includes(opt)}
                                  onChange={() => toggleMultiAnswer(q.id, opt)} className="text-primary-600 rounded" />
                                <span className="text-sm text-slate-700 dark:text-slate-300">{opt}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {!result && (
                  <div className="p-5 border-t border-slate-200 dark:border-dark-600">
                    <button onClick={handleSubmitQuiz} disabled={submitting}
                      className="w-full bg-primary-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center gap-2">
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      Submit Assessment
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
