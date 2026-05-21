import React, { useEffect, useState, useRef } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, RefreshControl,
  Modal, TextInput, Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import ScreenHeader from '../../components/ScreenHeader'
import { Card, Badge, EmptyState, Button, fonts } from '../../components/ui'
import {
  getEnrollments, getAssessmentsByCourse,
  getAssessmentSubmissionsByStudent, createAssessmentSubmission,
} from '../../services/api'

export default function AssessmentsScreen() {
  const { colors, isDark } = useTheme()
  const { user } = useAuth()
  const [assessments, setAssessments] = useState<any[]>([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Quiz / Exam
  const [taking, setTaking] = useState<any>(null)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ score: number; max: number } | null>(null)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)

  // Activity
  const [activityModal, setActivityModal] = useState<any>(null)
  const [activityNote, setActivityNote] = useState('')
  const [activityFileName, setActivityFileName] = useState('')
  const [submittingActivity, setSubmittingActivity] = useState(false)

  const fetchData = async () => {
    if (!user) return
    try {
      const enrollRes = await getEnrollments()
      const mine = enrollRes.data.filter((e: any) => e.studentId === user.id && e.status === 'Active')
      const all: any[] = []
      for (const e of mine) {
        const res = await getAssessmentsByCourse(e.courseId)
        all.push(...res.data)
      }
      setAssessments(all)
      const subsRes = await getAssessmentSubmissionsByStudent(user.id)
      setSubmissions(subsRes.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  // Timer for quiz/exam
  useEffect(() => {
    if (!taking || !timeLeft) return
    if (timeLeft <= 0) { handleSubmitQuiz(); return }
    const t = setTimeout(() => setTimeLeft(prev => (prev || 1) - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, taking])

  const isSubmitted = (id: number) => submissions.some(s => s.assessmentId === id)
  const getSubmission = (id: number) => submissions.find(s => s.assessmentId === id)

  // ── Quiz / Exam ──────────────────────────────────────────────────────────
  const startAssessment = (a: any) => {
    setTaking(a); setAnswers({}); setResult(null)
    setTimeLeft(a.timeLimit > 0 ? a.timeLimit * 60 : null)
  }

  const handleSubmitQuiz = async () => {
    if (!taking || !user) return
    setSubmitting(true)
    try {
      let score = 0
      taking.questions.forEach((q: any) => {
        const ans = answers[q.id]
        if (q.type === 'multiple_choice' || q.type === 'identification') {
          if (typeof ans === 'string' && ans.toLowerCase().trim() === (q.correctAnswer || '').toLowerCase().trim())
            score += q.points
        } else if (q.type === 'select_multiple') {
          const correct = q.correctAnswers || [], selected = ans || []
          if (correct.length === selected.length && correct.every((c: string) => selected.includes(c)))
            score += q.points
        }
      })
      await createAssessmentSubmission({
        assessmentId: taking.id, studentId: user.id, answers, score,
        submittedAt: new Date().toISOString().split('T')[0],
        gradedAt: new Date().toISOString().split('T')[0],
        autoGraded: true,
      })
      setResult({ score, max: taking.maxScore })
      setTimeLeft(null)
      fetchData()
    } catch (e) { console.error(e) } finally { setSubmitting(false) }
  }

  const toggleMulti = (qId: string, opt: string) => {
    const cur = answers[qId] || []
    setAnswers({ ...answers, [qId]: cur.includes(opt) ? cur.filter((o: string) => o !== opt) : [...cur, opt] })
  }

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  // ── Activity ─────────────────────────────────────────────────────────────
  const openActivity = (a: any) => {
    setActivityModal(a); setActivityNote(''); setActivityFileName('')
  }

  const handleSubmitActivity = async () => {
    if (!activityModal || !user || !activityFileName.trim()) return
    setSubmittingActivity(true)
    try {
      await createAssessmentSubmission({
        assessmentId: activityModal.id, studentId: user.id,
        answers: {}, fileName: activityFileName.trim(),
        fileNote: activityNote, score: null,
        submittedAt: new Date().toISOString().split('T')[0],
        gradedAt: null, autoGraded: false,
      })
      setActivityModal(null)
      fetchData()
    } catch (e) { console.error(e) } finally { setSubmittingActivity(false) }
  }

  const activities = assessments.filter(a => a.type === 'activity' || a.type === 'assignment')
  const quizExam = assessments.filter(a => a.type === 'quiz' || a.type === 'exam')

  const sectionLabel = (label: string) => (
    <Text style={{ fontSize: 11, fontFamily: fonts.bold, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginTop: 4 }}>
      {label}
    </Text>
  )

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Assessments" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 8 }}
      >
        {assessments.length === 0 && (
          <EmptyState icon="📝" title="No assessments yet" subtitle="Assessments from your subjects will appear here" />
        )}

        {/* Activities & Assignments */}
        {activities.length > 0 && (
          <>
            {sectionLabel('Activities & Assignments')}
            {activities.map(a => {
              const submitted = isSubmitted(a.id)
              const sub = getSubmission(a.id)
              return (
                <Card key={a.id} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                    <View style={{ width: 38, height: 38, backgroundColor: isDark ? '#2d1f4e' : '#f3f0ff', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="attach-outline" size={20} color="#7c3aed" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontFamily: fonts.bold, color: colors.text }}>{a.title}</Text>
                      <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted, marginTop: 2 }}>
                        Due: {a.dueDate} · Max: {a.maxScore} pts
                      </Text>
                      {a.description ? (
                        <Text style={{ fontSize: 12, fontFamily: fonts.regular, color: colors.textSecondary, marginTop: 6, lineHeight: 18 }}>
                          {a.description}
                        </Text>
                      ) : null}
                      {a.guideFile ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}>
                          <Ionicons name="document-text-outline" size={12} color={colors.primary} />
                          <Text style={{ fontSize: 11, fontFamily: fonts.medium, color: colors.primary }}>Guide: {a.guideFile}</Text>
                        </View>
                      ) : null}
                    </View>
                    <View style={{ backgroundColor: isDark ? '#2d1f4e' : '#f3f0ff', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 }}>
                      <Text style={{ fontSize: 9, fontFamily: fonts.bold, color: '#7c3aed', textTransform: 'uppercase' }}>{a.type}</Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    {submitted ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                        <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                        <Text style={{ fontSize: 13, fontFamily: fonts.semibold, color: colors.success }}>Submitted</Text>
                        {sub?.fileName ? (
                          <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted }}>— {sub.fileName}</Text>
                        ) : null}
                        {sub?.score != null ? (
                          <Text style={{ fontSize: 13, fontFamily: fonts.bold, color: colors.text, marginLeft: 4 }}>{sub.score}/{a.maxScore}</Text>
                        ) : (
                          <Text style={{ fontSize: 11, fontFamily: fonts.medium, color: colors.warning, marginLeft: 4 }}>Awaiting grade</Text>
                        )}
                      </View>
                    ) : (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                        <Text style={{ fontSize: 12, fontFamily: fonts.regular, color: colors.textMuted }}>Not submitted</Text>
                      </View>
                    )}
                    {!submitted && (
                      <TouchableOpacity onPress={() => openActivity(a)}
                        style={{ backgroundColor: '#7c3aed', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <Ionicons name="cloud-upload-outline" size={14} color="#fff" />
                        <Text style={{ fontSize: 12, fontFamily: fonts.bold, color: '#fff' }}>Submit</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </Card>
              )
            })}
          </>
        )}

        {/* Quizzes & Exams */}
        {quizExam.length > 0 && (
          <>
            {sectionLabel('Quizzes & Exams')}
            {quizExam.map(a => {
              const submitted = isSubmitted(a.id)
              const sub = getSubmission(a.id)
              const isExam = a.type === 'exam'
              return (
                <Card key={a.id} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                    <View style={{ width: 38, height: 38, backgroundColor: isExam ? (isDark ? '#2d0f0f' : '#fff5f5') : (isDark ? '#2d2000' : '#fff9db'), borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="clipboard-outline" size={20} color={isExam ? '#e03131' : '#e67700'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontFamily: fonts.bold, color: colors.text }}>{a.title}</Text>
                      <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted, marginTop: 2 }}>
                        {a.questions?.length || 0} questions · {a.maxScore} pts · Due: {a.dueDate}
                      </Text>
                      {a.timeLimit > 0 && (
                        <Text style={{ fontSize: 10, fontFamily: fonts.medium, color: colors.warning, marginTop: 2 }}>
                          ⏱ {a.timeLimit} min time limit
                        </Text>
                      )}
                    </View>
                    <Badge label={a.type} />
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    {submitted ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                        <Text style={{ fontSize: 13, fontFamily: fonts.semibold, color: colors.success }}>Submitted</Text>
                        {sub?.score != null && (
                          <Text style={{ fontSize: 13, fontFamily: fonts.bold, color: colors.text, marginLeft: 4 }}>
                            {sub.score}/{a.maxScore}
                          </Text>
                        )}
                      </View>
                    ) : (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                        <Text style={{ fontSize: 12, fontFamily: fonts.regular, color: colors.textMuted }}>Not submitted</Text>
                      </View>
                    )}
                    {!submitted && (
                      <TouchableOpacity onPress={() => startAssessment(a)}
                        style={{ backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 }}>
                        <Text style={{ fontSize: 12, fontFamily: fonts.bold, color: '#fff' }}>Take</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </Card>
              )
            })}
          </>
        )}
      </ScrollView>

      {/* ── Activity Submit Modal ─────────────────────────────────────────── */}
      <Modal visible={!!activityModal} animationType="slide" presentationStyle="pageSheet"
        onRequestClose={() => setActivityModal(null)}>
        {activityModal && (
          <View style={{ flex: 1, backgroundColor: colors.background }}>
            <View style={{ backgroundColor: colors.surface, paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TouchableOpacity onPress={() => setActivityModal(null)}>
                <Ionicons name="close" size={22} color={colors.text} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontFamily: fonts.bold, color: colors.text }}>{activityModal.title}</Text>
                <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted, textTransform: 'capitalize' }}>
                  {activityModal.type} · Due {activityModal.dueDate}
                </Text>
              </View>
            </View>

            <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
              {/* Instructions */}
              {activityModal.description ? (
                <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 14, padding: 14 }}>
                  <Text style={{ fontSize: 11, fontFamily: fonts.bold, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Instructions</Text>
                  <Text style={{ fontSize: 14, fontFamily: fonts.regular, color: colors.text, lineHeight: 22 }}>
                    {activityModal.description}
                  </Text>
                </View>
              ) : null}

              {/* Guide file */}
              {activityModal.guideFile ? (
                <View style={{ backgroundColor: colors.primaryLight, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Ionicons name="document-text-outline" size={18} color={colors.primary} />
                  <Text style={{ fontSize: 13, fontFamily: fonts.medium, color: colors.primary, flex: 1 }}>
                    Guide: {activityModal.guideFile}
                  </Text>
                </View>
              ) : null}

              {/* File name input (simulated — no real file picker in RN without expo-document-picker) */}
              <View>
                <Text style={{ fontSize: 12, fontFamily: fonts.semibold, color: colors.textSecondary, marginBottom: 8 }}>
                  File Name <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Ionicons name="attach-outline" size={18} color={colors.textMuted} />
                  <TextInput
                    value={activityFileName}
                    onChangeText={setActivityFileName}
                    placeholder="e.g. activity1_yourname.pdf"
                    placeholderTextColor={colors.textMuted}
                    style={{ flex: 1, fontSize: 14, fontFamily: fonts.regular, color: colors.text }}
                  />
                </View>
                <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted, marginTop: 4 }}>
                  Enter the filename of your work (PDF, DOCX, JPG, etc.)
                </Text>
              </View>

              {/* Note */}
              <View>
                <Text style={{ fontSize: 12, fontFamily: fonts.semibold, color: colors.textSecondary, marginBottom: 8 }}>
                  Note to Teacher (optional)
                </Text>
                <TextInput
                  value={activityNote}
                  onChangeText={setActivityNote}
                  placeholder="Add a note or comment for your teacher..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={4}
                  style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontFamily: fonts.regular, color: colors.text, textAlignVertical: 'top', minHeight: 100 }}
                />
              </View>

              <Button
                title="Submit Activity"
                onPress={handleSubmitActivity}
                loading={submittingActivity}
                disabled={!activityFileName.trim()}
              />
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* ── Quiz / Exam Modal ─────────────────────────────────────────────── */}
      <Modal visible={!!taking} animationType="slide" presentationStyle="fullScreen"
        onRequestClose={() => {
          if (!result) Alert.alert('Exit?', 'Your progress will be lost.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Exit', style: 'destructive', onPress: () => { setTaking(null); setTimeLeft(null) } },
          ])
        }}>
        {taking && (
          <View style={{ flex: 1, backgroundColor: colors.background }}>
            {/* Header */}
            <View style={{ backgroundColor: colors.surface, paddingTop: 52, paddingBottom: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {!result && (
                <TouchableOpacity onPress={() => Alert.alert('Exit?', 'Progress will be lost.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Exit', style: 'destructive', onPress: () => { setTaking(null); setTimeLeft(null) } },
                ])}>
                  <Ionicons name="close" size={22} color={colors.text} />
                </TouchableOpacity>
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontFamily: fonts.bold, color: colors.text }}>{taking.title}</Text>
                <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted }}>
                  {taking.questions?.length} questions · {taking.maxScore} pts
                </Text>
              </View>
              {timeLeft !== null && !result && (
                <View style={{ backgroundColor: timeLeft < 60 ? (isDark ? '#2d0f0f' : '#fff5f5') : colors.primaryLight, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 }}>
                  <Text style={{ fontSize: 14, fontFamily: fonts.bold, color: timeLeft < 60 ? colors.error : colors.primary }}>
                    ⏱ {formatTime(timeLeft)}
                  </Text>
                </View>
              )}
            </View>

            {result ? (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
                <View style={{ width: 80, height: 80, backgroundColor: colors.successLight, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                  <Ionicons name="checkmark-circle" size={48} color={colors.success} />
                </View>
                <Text style={{ fontSize: 22, fontFamily: fonts.bold, color: colors.text, marginBottom: 8 }}>Submitted!</Text>
                <Text style={{ fontSize: 40, fontFamily: fonts.extrabold, color: colors.primary, marginBottom: 4 }}>
                  {result.score}/{result.max}
                </Text>
                <Text style={{ fontSize: 16, fontFamily: fonts.regular, color: colors.textSecondary, marginBottom: 32 }}>
                  {Math.round((result.score / result.max) * 100)}% score
                </Text>
                <Button title="Close" onPress={() => { setTaking(null); setResult(null) }} />
              </View>
            ) : (
              <>
                <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
                  {taking.questions?.map((q: any, qi: number) => (
                    <Card key={q.id}>
                      <Text style={{ fontSize: 14, fontFamily: fonts.bold, color: colors.text, marginBottom: 12 }}>
                        <Text style={{ color: colors.primary }}>Q{qi + 1}. </Text>
                        {q.question}
                        <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted }}> ({q.points} pts)</Text>
                      </Text>

                      {q.type === 'multiple_choice' && q.options?.map((opt: string) => (
                        <TouchableOpacity key={opt} onPress={() => setAnswers({ ...answers, [q.id]: opt })}
                          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, borderWidth: 2, borderColor: answers[q.id] === opt ? colors.primary : colors.border, backgroundColor: answers[q.id] === opt ? colors.primaryLight : 'transparent', marginBottom: 6 }}>
                          <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: answers[q.id] === opt ? colors.primary : colors.border, backgroundColor: answers[q.id] === opt ? colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                            {answers[q.id] === opt && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' }} />}
                          </View>
                          <Text style={{ fontSize: 13, fontFamily: fonts.regular, color: colors.text, flex: 1 }}>{opt}</Text>
                        </TouchableOpacity>
                      ))}

                      {q.type === 'identification' && (
                        <TextInput value={answers[q.id] || ''} onChangeText={t => setAnswers({ ...answers, [q.id]: t })}
                          placeholder="Type your answer..." placeholderTextColor={colors.textMuted}
                          style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 10, padding: 12, fontSize: 14, fontFamily: fonts.regular, color: colors.text, borderWidth: 1, borderColor: colors.border }} />
                      )}

                      {q.type === 'select_multiple' && (
                        <>
                          <Text style={{ fontSize: 11, fontFamily: fonts.regular, color: colors.textMuted, marginBottom: 8 }}>Select all that apply:</Text>
                          {q.options?.map((opt: string) => {
                            const selected = (answers[q.id] || []).includes(opt)
                            return (
                              <TouchableOpacity key={opt} onPress={() => toggleMulti(q.id, opt)}
                                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, borderWidth: 2, borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primaryLight : 'transparent', marginBottom: 6 }}>
                                <View style={{ width: 18, height: 18, borderRadius: 4, borderWidth: 2, borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                                  {selected && <Ionicons name="checkmark" size={12} color="#fff" />}
                                </View>
                                <Text style={{ fontSize: 13, fontFamily: fonts.regular, color: colors.text, flex: 1 }}>{opt}</Text>
                              </TouchableOpacity>
                            )
                          })}
                        </>
                      )}
                    </Card>
                  ))}
                </ScrollView>
                <View style={{ padding: 16, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border }}>
                  <Button title="Submit Assessment" onPress={handleSubmitQuiz} loading={submitting} />
                </View>
              </>
            )}
          </View>
        )}
      </Modal>
    </View>
  )
}
