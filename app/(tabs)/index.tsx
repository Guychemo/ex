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
  const [refreshing, setRefreshing] = useState(false);

  const loadExams = async () => {
    if (!user) return;
    try {
      const exams = await getUserExams(user.uid);
      setRecentExams(exams.slice(0, 5));
    } catch {
      // Silently handle - exams will show as empty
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

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <View style={styles.content}>
        <Text style={[styles.welcome, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('home.welcome', { name: displayName })}
        </Text>

        {/* Quick Actions */}
        <View style={[styles.quickActions, rtl && { flexDirection: 'row-reverse' }]}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: Colors.primary }]}
            onPress={() => router.push('/(tabs)/upload')}
          >
            <Ionicons name="cloud-upload" size={32} color="#fff" />
            <Text style={styles.actionText}>{t('home.uploadMaterial')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: Colors.accent }]}
            onPress={() => router.push('/(tabs)/exams')}
          >
            <Ionicons name="document-text" size={32} color="#fff" />
            <Text style={styles.actionText}>{t('exams.title')}</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Card */}
        <View style={[styles.statsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: Colors.primary }]}>{recentExams.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('home.totalExams')}</Text>
          </View>
        </View>

        {/* Recent Exams */}
        <Text style={[styles.sectionTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('home.recentExams')}
        </Text>

        {recentExams.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="school-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('home.noExams')}</Text>
          </View>
        ) : (
          recentExams.map((exam) => (
            <TouchableOpacity
              key={exam.id}
              style={[styles.examCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push(`/(tabs)/exams?id=${exam.id}`)}
            >
              <View style={[styles.examCardContent, rtl && { flexDirection: 'row-reverse' }]}>
                <View style={styles.examIcon}>
                  <Ionicons name="document-text" size={24} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.examTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
                    {exam.title}
                  </Text>
                  <Text style={[styles.examMeta, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
                    {t('exams.questions', { count: exam.questions.length })} | {t('exams.points', { count: exam.totalPoints })}
                  </Text>
                </View>
                <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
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
  },
  welcome: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  statsCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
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
  },
  examCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  examCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  examIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  examTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  examMeta: {
    fontSize: 12,
    marginTop: 2,
  },
});
