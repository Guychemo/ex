import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useColorScheme } from '../../components/useColorScheme';
import Colors from '../../constants/Colors';
import Button from '../../components/Button';
import { getUserExams, deleteExam, Exam } from '../../services/exam';
import { generatePDF, sharePDF } from '../../services/pdf';

export default function ExamsScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { rtl } = useLanguage();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [exams, setExams] = useState<Exam[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedExam, setExpandedExam] = useState<string | null>(null);
  const [showAnswers, setShowAnswers] = useState<Record<string, boolean>>({});

  const loadExams = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getUserExams(user.uid);
      setExams(data);
    } catch {
      // Handle silently
    }
  }, [user]);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadExams();
    setRefreshing(false);
  };

  const handleDelete = (examId: string) => {
    Alert.alert(t('exams.deleteExam'), t('exams.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteExam(examId);
          setExams((prev) => prev.filter((e) => e.id !== examId));
        },
      },
    ]);
  };

  const handleExportPDF = async (exam: Exam) => {
    try {
      const uri = await generatePDF(exam, showAnswers[exam.id!] ?? false, rtl);
      await sharePDF(uri);
    } catch (err) {
      Alert.alert(t('common.error'), String(err));
    }
  };

  const toggleAnswers = (examId: string) => {
    setShowAnswers((prev) => ({ ...prev, [examId]: !prev[examId] }));
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <View style={styles.content}>
        {exams.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="document-text-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('exams.noExams')}</Text>
          </View>
        ) : (
          exams.map((exam) => (
            <View key={exam.id} style={[styles.examCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TouchableOpacity
                onPress={() => setExpandedExam(expandedExam === exam.id ? null : exam.id!)}
                style={styles.examHeader}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.examTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
                    {exam.title}
                  </Text>
                  <Text style={[styles.examMeta, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
                    {t('exams.questions', { count: exam.questions.length })} | {t('exams.points', { count: exam.totalPoints })}
                  </Text>
                  <Text style={[styles.examDate, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
                    {t('exams.created', { date: new Date(exam.createdAt).toLocaleDateString() })}
                  </Text>
                </View>
                <Ionicons
                  name={expandedExam === exam.id ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              {expandedExam === exam.id && (
                <View style={styles.examExpanded}>
                  <View style={[styles.actionRow, rtl && { flexDirection: 'row-reverse' }]}>
                    <Button
                      title={showAnswers[exam.id!] ? t('exams.hideAnswers') : t('exams.showAnswers')}
                      onPress={() => toggleAnswers(exam.id!)}
                      variant="outline"
                      style={{ flex: 1 }}
                    />
                    <Button
                      title={t('exams.exportPdf')}
                      onPress={() => handleExportPDF(exam)}
                      variant="outline"
                      icon={<Ionicons name="download" size={16} color={Colors.primary} />}
                      style={{ flex: 1 }}
                    />
                  </View>

                  {exam.questions.map((q, idx) => (
                    <View key={q.id} style={[styles.questionCard, { borderColor: colors.border }]}>
                      <View style={[styles.questionHeader, rtl && { flexDirection: 'row-reverse' }]}>
                        <Text style={[styles.questionNumber, { color: Colors.primary }]}>{idx + 1}.</Text>
                        <Text style={[styles.questionType, { color: colors.textSecondary }]}>
                          ({q.points} pts)
                        </Text>
                      </View>
                      <Text style={[styles.questionText, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
                        {q.question}
                      </Text>
                      {q.options && (
                        <View style={styles.options}>
                          {q.options.map((opt, j) => (
                            <Text key={j} style={[styles.optionText, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
                              {String.fromCharCode(65 + j)}. {opt}
                            </Text>
                          ))}
                        </View>
                      )}
                      {showAnswers[exam.id!] && (
                        <View style={[styles.answerBox, { backgroundColor: Colors.primary + '10' }]}>
                          <Text style={[styles.answerLabel, { color: Colors.primary }]}>{t('exams.answerKey')}:</Text>
                          <Text style={[styles.answerText, { color: colors.text }]}>{q.correctAnswer}</Text>
                          <Text style={[styles.explanation, { color: colors.textSecondary }]}>{q.explanation}</Text>
                        </View>
                      )}
                    </View>
                  ))}

                  <Button
                    title={t('exams.deleteExam')}
                    onPress={() => handleDelete(exam.id!)}
                    variant="danger"
                    icon={<Ionicons name="trash" size={16} color="#fff" />}
                    style={{ marginTop: 8 }}
                  />
                </View>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  emptyState: {
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
    borderWidth: 1,
    gap: 16,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  examCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  examHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  examTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  examMeta: {
    fontSize: 13,
    marginTop: 4,
  },
  examDate: {
    fontSize: 12,
    marginTop: 2,
  },
  examExpanded: {
    padding: 16,
    paddingTop: 0,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  questionCard: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  questionType: {
    fontSize: 12,
  },
  questionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  options: {
    marginTop: 8,
    gap: 4,
  },
  optionText: {
    fontSize: 14,
    paddingVertical: 2,
  },
  answerBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
  },
  answerLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  answerText: {
    fontSize: 14,
    fontWeight: '600',
  },
  explanation: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 4,
  },
});
