import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useColorScheme } from '../../components/useColorScheme';
import Colors from '../../constants/Colors';
import { getUserExams, Exam } from '../../services/exam';

export default function HomeScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { rtl } = useLanguage();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [recentExams, setRecentExams] = useState<Exam[]>([]);
  const [totalExams, setTotalExams] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadExams = async () => {
    if (!user) return;
    try {
      const exams = await getUserExams(user.uid);
      setTotalExams(exams.length);
      setRecentExams(exams.slice(0, 5));
    } catch {
      // Silently handle
    }
  };

  useEffect(() => {
    loadExams();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadExams();
    setRefreshing(false);
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const greeting = getGreeting();

  function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return rtl ? 'bokerTov' : 'goodMorning';
    if (hour < 17) return rtl ? 'tzohorayimTovim' : 'goodAfternoon';
    return rtl ? 'erevTov' : 'goodEvening';
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <View style={styles.content}>
        {/* Personal Greeting */}
        <View style={[styles.greetingSection, rtl && { alignItems: 'flex-end' }]}>
          <Text style={[styles.welcome, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
            {t('home.welcome', { name: displayName })}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
            {t('home.subtitle')}
          </Text>
        </View>

        {/* Create New Exam — Primary CTA */}
        <TouchableOpacity
          style={styles.createExamButton}
          onPress={() => router.push('/(tabs)/upload')}
          activeOpacity={0.85}
        >
          <View style={styles.createExamGradient}>
            <View style={[styles.createExamContent, rtl && { flexDirection: 'row-reverse' }]}>
              <View style={styles.createExamIconCircle}>
                <Ionicons name="add" size={32} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.createExamTitle, { textAlign: rtl ? 'right' : 'left' }]}>
                  {t('home.createNewExam')}
                </Text>
                <Text style={[styles.createExamDesc, { textAlign: rtl ? 'right' : 'left' }]}>
                  {t('home.createNewExamDesc')}
                </Text>
              </View>
              <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={24} color="rgba(255,255,255,0.8)" />
            </View>
          </View>
        </TouchableOpacity>

        {/* Quick Access Tiles */}
        <View style={[styles.quickTiles, rtl && { flexDirection: 'row-reverse' }]}>
          <TouchableOpacity
            style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/(tabs)/exams')}
          >
            <View style={[styles.tileIconBg, { backgroundColor: Colors.primary + '15' }]}>
              <Ionicons name="document-text" size={24} color={Colors.primary} />
            </View>
            <Text style={[styles.tileNumber, { color: Colors.primary }]}>{totalExams}</Text>
            <Text style={[styles.tileLabel, { color: colors.textSecondary }]}>{t('home.totalExams')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/(tabs)/chat')}
          >
            <View style={[styles.tileIconBg, { backgroundColor: '#8B5CF6' + '15' }]}>
              <Ionicons name="chatbubbles" size={24} color="#8B5CF6" />
            </View>
            <Text style={[styles.tileChatTitle, { color: colors.text }]}>{t('home.aiChat')}</Text>
            <Text style={[styles.tileLabel, { color: colors.textSecondary }]}>{t('home.aiChatDesc')}</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Exams History */}
        <View style={[styles.sectionHeader, rtl && { flexDirection: 'row-reverse' }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('home.recentExams')}
          </Text>
          {recentExams.length > 0 && (
            <TouchableOpacity onPress={() => router.push('/(tabs)/exams')}>
              <Text style={[styles.viewAll, { color: Colors.primary }]}>{t('home.viewAll')}</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentExams.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="school-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('home.noExams')}</Text>
            <TouchableOpacity
              style={[styles.emptyButton, { backgroundColor: Colors.primary }]}
              onPress={() => router.push('/(tabs)/upload')}
            >
              <Ionicons name="add-circle-outline" size={18} color="#fff" />
              <Text style={styles.emptyButtonText}>{t('home.createNewExam')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          recentExams.map((exam) => (
            <TouchableOpacity
              key={exam.id}
              style={[styles.examCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push(`/(tabs)/exams?id=${exam.id}`)}
              activeOpacity={0.7}
            >
              <View style={[styles.examCardContent, rtl && { flexDirection: 'row-reverse' }]}>
                <View style={styles.examIcon}>
                  <Ionicons name="document-text" size={22} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.examTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]} numberOfLines={1}>
                    {exam.title}
                  </Text>
                  <View style={[styles.examMetaRow, rtl && { flexDirection: 'row-reverse' }]}>
                    <View style={[styles.examMetaChip, { backgroundColor: Colors.primary + '12' }]}>
                      <Ionicons name="help-circle-outline" size={12} color={Colors.primary} />
                      <Text style={[styles.examMetaChipText, { color: Colors.primary }]}>
                        {t('home.questionsCount', { count: exam.questions.length })}
                      </Text>
                    </View>
                    <Text style={[styles.examDate, { color: colors.textSecondary }]}>
                      {t('home.createdAt', { date: new Date(exam.createdAt).toLocaleDateString() })}
                    </Text>
                  </View>
                </View>
                <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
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
    paddingBottom: 32,
  },
  greetingSection: {
    marginBottom: 20,
  },
  welcome: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
  },
  createExamButton: {
    marginBottom: 20,
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  createExamGradient: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    padding: 20,
  },
  createExamContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  createExamIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createExamTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 3,
  },
  createExamDesc: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  quickTiles: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  tile: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  tileIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  tileNumber: {
    fontSize: 28,
    fontWeight: '800',
  },
  tileChatTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  tileLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  examCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  examCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  examIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: Colors.primary + '12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  examTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  examMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  examMetaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  examMetaChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  examDate: {
    fontSize: 11,
  },
});
