import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useColorScheme } from '../../components/useColorScheme';
import Colors from '../../constants/Colors';
import Input from '../../components/Input';
import Button from '../../components/Button';

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const { resetPassword } = useAuth();
  const { rtl } = useLanguage();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      setError(t('auth.invalidEmail'));
      return;
    }

    setLoading(true);
    setError('');
    try {
      await resetPassword(email.trim());
      setSuccess(true);
    } catch {
      setError(t('auth.invalidEmail'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableOpacity style={[styles.backButton, rtl && { right: 24, left: undefined }]} onPress={() => router.back()}>
        <Ionicons name={rtl ? 'arrow-forward' : 'arrow-back'} size={24} color={colors.text} />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{t('auth.resetPassword')}</Text>

        {success ? (
          <View style={[styles.successBox, { backgroundColor: colors.success + '15' }]}>
            <Ionicons name="checkmark-circle" size={48} color={colors.success} />
            <Text style={[styles.successText, { color: colors.success }]}>{t('auth.resetEmailSent')}</Text>
            <Button title={t('auth.login')} onPress={() => router.back()} variant="outline" style={{ marginTop: 16 }} />
          </View>
        ) : (
          <>
            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.error + '15' }]}>
                <Text style={{ color: colors.error, textAlign: rtl ? 'right' : 'left' }}>{error}</Text>
              </View>
            ) : null}

            <Input
              label={t('auth.email')}
              placeholder={t('auth.emailPlaceholder')}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Button title={t('auth.sendResetLink')} onPress={handleReset} loading={loading} style={{ marginTop: 8 }} />
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 24,
    zIndex: 10,
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  errorBox: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  successBox: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  successText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
  },
});
