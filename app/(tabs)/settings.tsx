import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useColorScheme } from '../../components/useColorScheme';
import Colors from '../../constants/Colors';
import LanguageSelector from '../../components/LanguageSelector';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { rtl, language } = useLanguage();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const languageLabels: Record<string, string> = {
    he: 'עברית',
    en: 'English',
    ar: 'العربية',
  };

  const handleLogout = () => {
    Alert.alert(t('auth.logOut'), t('auth.logOutConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('auth.logOut'),
        style: 'destructive',
        onPress: logout,
      },
    ]);
  };

  const SettingRow = ({
    icon,
    label,
    value,
    onPress,
    danger,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
    danger?: boolean;
  }) => (
    <TouchableOpacity
      style={[styles.settingRow, { borderColor: colors.border }, rtl && { flexDirection: 'row-reverse' }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <Ionicons name={icon} size={22} color={danger ? colors.error : Colors.primary} />
      <Text
        style={[
          styles.settingLabel,
          { color: danger ? colors.error : colors.text, flex: 1, textAlign: rtl ? 'right' : 'left' },
          rtl ? { marginRight: 12 } : { marginLeft: 12 },
        ]}
      >
        {label}
      </Text>
      {value && <Text style={[styles.settingValue, { color: colors.textSecondary }]}>{value}</Text>}
      {onPress && (
        <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Profile Section */}
        <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color="#fff" />
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>
            {user?.displayName || 'User'}
          </Text>
          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
        </View>

        {/* Settings Sections */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
          {t('settings.account')}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow icon="person-outline" label={t('settings.displayName')} value={user?.displayName || ''} />
          <SettingRow icon="language" label={t('settings.language')} value={languageLabels[language]} onPress={() => setShowLanguageModal(true)} />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
          {t('settings.about')}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SettingRow icon="information-circle-outline" label={t('settings.version')} value="1.0.0" />
        </View>

        <TouchableOpacity style={[styles.logoutButton, { borderColor: colors.error }]} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={colors.error} />
          <Text style={[styles.logoutText, { color: colors.error }]}>{t('auth.logOut')}</Text>
        </TouchableOpacity>
      </View>

      <LanguageSelector visible={showLanguageModal} onClose={() => setShowLanguageModal(false)} />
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
  profileCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 14,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 20,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingLabel: {
    fontSize: 16,
  },
  settingValue: {
    fontSize: 14,
    marginHorizontal: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginTop: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
