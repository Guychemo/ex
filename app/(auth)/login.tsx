import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useColorScheme } from '../../components/useColorScheme';
import Colors from '../../constants/Colors';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LanguageSelector from '../../components/LanguageSelector';

export default function LoginScreen() {
  const { t } = useTranslation();
  const { login, signInWithGoogle, signInWithApple } = useAuth();
  const { rtl } = useLanguage();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError(t('auth.invalidEmail'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
    } catch {
      setError(t('auth.loginError'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError('');
    try {
      await signInWithGoogle();
    } catch {
      setError(t('auth.loginError'));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setAppleLoading(true);
    setError('');
    try {
      await signInWithApple();
    } catch {
      setError(t('auth.loginError'));
    } finally {
      setAppleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity style={styles.languageButton} onPress={() => setShowLanguageModal(true)}>
          <Ionicons name="language" size={24} color={Colors.primary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={[styles.appName, { color: Colors.primary }]}>ExamAI</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t('auth.login')}
          </Text>
        </View>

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
          autoComplete="email"
        />

        <Input
          label={t('auth.password')}
          placeholder={t('auth.passwordPlaceholder')}
          value={password}
          onChangeText={setPassword}
          isPassword
          autoComplete="password"
        />

        <TouchableOpacity
          onPress={() => router.push('/(auth)/forgot-password')}
          style={[styles.forgotButton, { alignSelf: rtl ? 'flex-start' : 'flex-end' }]}
        >
          <Text style={{ color: Colors.primary, fontSize: 14 }}>{t('auth.forgotPassword')}</Text>
        </TouchableOpacity>

        <Button title={t('auth.login')} onPress={handleLogin} loading={loading} style={{ marginTop: 8 }} />

        <View style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.dividerText, { color: colors.textSecondary }]}>{t('common.or')}</Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        <Button
          title={t('auth.signInWithGoogle')}
          onPress={handleGoogleSignIn}
          variant="outline"
          loading={googleLoading}
          icon={<Ionicons name="logo-google" size={20} color={Colors.primary} />}
          style={{ marginBottom: 12 }}
        />

        {Platform.OS === 'ios' || Platform.OS === 'web' ? (
          <Button
            title={t('auth.signInWithApple')}
            onPress={handleAppleSignIn}
            variant="secondary"
            loading={appleLoading}
            icon={<Ionicons name="logo-apple" size={20} color="#fff" />}
          />
        ) : null}

        <View style={styles.footer}>
          <Text style={{ color: colors.textSecondary }}>{t('auth.noAccount')} </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={{ color: Colors.primary, fontWeight: '600' }}>{t('auth.register')}</Text>
          </TouchableOpacity>
        </View>

        <LanguageSelector visible={showLanguageModal} onClose={() => setShowLanguageModal(false)} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  languageButton: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
    padding: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  errorBox: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  forgotButton: {
    marginBottom: 8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
});
