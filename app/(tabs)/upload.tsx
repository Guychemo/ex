import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useColorScheme } from '../../components/useColorScheme';
import Colors from '../../constants/Colors';
import Button from '../../components/Button';
import { pickDocument, pickImage, extractTextFromFile, UploadResult } from '../../services/storage';
import { generateExam, saveExam } from '../../services/exam';

type Difficulty = 'easy' | 'medium' | 'hard';

export default function UploadScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { rtl, language } = useLanguage();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [textContent, setTextContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<UploadResult | null>(null);
  const [numQuestions, setNumQuestions] = useState('10');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [generating, setGenerating] = useState(false);

  const handlePickDocument = async () => {
    try {
      const file = await pickDocument();
      if (file) {
        setSelectedFile(file);
        const text = await extractTextFromFile(file);
        setTextContent(text);
      }
    } catch (err) {
      Alert.alert(t('common.error'), String(err));
    }
  };

  const handlePickImage = async (useCamera = false) => {
    try {
      const file = await pickImage(useCamera);
      if (file) {
        setSelectedFile(file);
        setTextContent(`[${t('upload.uploadDocument')}: ${file.name}]`);
      }
    } catch (err) {
      Alert.alert(t('common.error'), String(err));
    }
  };

  const handleGenerate = async () => {
    if (!textContent.trim()) {
      Alert.alert(t('common.error'), t('upload.pasteText'));
      return;
    }
    if (!user) return;

    setGenerating(true);
    try {
      const examData = await generateExam({
        material: textContent,
        numQuestions: parseInt(numQuestions, 10) || 10,
        difficulty,
        language,
      });

      const examId = await saveExam({
        ...examData,
        userId: user.uid,
        createdAt: new Date().toISOString(),
        sourceType: selectedFile ? 'file' : 'text',
        sourceName: selectedFile?.name,
      });

      setTextContent('');
      setSelectedFile(null);
      router.push(`/(tabs)/exams?id=${examId}`);
    } catch (err) {
      Alert.alert(t('common.error'), String(err));
    } finally {
      setGenerating(false);
    }
  };

  const difficultyOptions: { key: Difficulty; label: string }[] = [
    { key: 'easy', label: t('upload.easy') },
    { key: 'medium', label: t('upload.medium') },
    { key: 'hard', label: t('upload.hard') },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Upload Buttons */}
        <Text style={[styles.sectionTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('upload.selectFile')}
        </Text>
        <Text style={[styles.hint, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
          {t('upload.supportedFormats')}
        </Text>

        <View style={[styles.uploadButtons, rtl && { flexDirection: 'row-reverse' }]}>
          <Button
            title={t('upload.uploadDocument')}
            onPress={handlePickDocument}
            variant="outline"
            icon={<Ionicons name="document" size={18} color={Colors.primary} />}
            style={{ flex: 1 }}
          />
          <Button
            title={t('upload.chooseFromLibrary')}
            onPress={() => handlePickImage(false)}
            variant="outline"
            icon={<Ionicons name="images" size={18} color={Colors.primary} />}
            style={{ flex: 1 }}
          />
        </View>

        <Button
          title={t('upload.takePhoto')}
          onPress={() => handlePickImage(true)}
          variant="outline"
          icon={<Ionicons name="camera" size={18} color={Colors.primary} />}
          style={{ marginBottom: 20 }}
        />

        {selectedFile && (
          <View style={[styles.fileInfo, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="document-attach" size={20} color={Colors.primary} />
            <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>
              {selectedFile.name}
            </Text>
          </View>
        )}

        {/* Text Input */}
        <Text style={[styles.sectionTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('upload.pasteText')}
        </Text>
        <TextInput
          style={[
            styles.textArea,
            {
              backgroundColor: colors.inputBackground,
              color: colors.text,
              borderColor: colors.border,
              textAlign: rtl ? 'right' : 'left',
              writingDirection: rtl ? 'rtl' : 'ltr',
            },
          ]}
          placeholder={t('upload.textPlaceholder')}
          placeholderTextColor={colors.textSecondary}
          value={textContent}
          onChangeText={setTextContent}
          multiline
          numberOfLines={8}
          textAlignVertical="top"
        />

        {/* Options */}
        <Text style={[styles.sectionTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('upload.numQuestions')}
        </Text>
        <View style={[styles.numInput, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
          <TextInput
            style={[styles.numInputText, { color: colors.text }]}
            value={numQuestions}
            onChangeText={setNumQuestions}
            keyboardType="number-pad"
            maxLength={3}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('upload.difficulty')}
        </Text>
        <View style={[styles.difficultyRow, rtl && { flexDirection: 'row-reverse' }]}>
          {difficultyOptions.map((opt) => (
            <Button
              key={opt.key}
              title={opt.label}
              onPress={() => setDifficulty(opt.key)}
              variant={difficulty === opt.key ? 'primary' : 'outline'}
              style={{ flex: 1 }}
            />
          ))}
        </View>

        {/* Generate Button */}
        <Button
          title={generating ? t('upload.generating') : t('upload.generate')}
          onPress={handleGenerate}
          loading={generating}
          disabled={!textContent.trim() || generating}
          icon={!generating ? <Ionicons name="sparkles" size={20} color="#fff" /> : undefined}
          style={styles.generateButton}
        />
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 8,
  },
  hint: {
    fontSize: 13,
    marginBottom: 12,
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 160,
    marginBottom: 16,
  },
  numInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 16,
    width: 100,
  },
  numInputText: {
    fontSize: 16,
    textAlign: 'center',
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  generateButton: {
    marginBottom: 40,
    paddingVertical: 18,
  },
});
