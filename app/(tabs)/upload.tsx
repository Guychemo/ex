import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useColorScheme } from '../../components/useColorScheme';
import Colors from '../../constants/Colors';
import Button from '../../components/Button';
import {
  pickDocument,
  pickImage,
  extractTextFromFile,
  UploadResult,
  getFileIcon,
  getFileTypeLabel,
} from '../../services/storage';
import { generateExam, saveExam } from '../../services/exam';

type Difficulty = 'easy' | 'medium' | 'hard';

export default function CreateExamScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { rtl, language } = useLanguage();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Study material
  const [materialFiles, setMaterialFiles] = useState<UploadResult[]>([]);
  const [textContent, setTextContent] = useState('');

  // Sample exam
  const [sampleExamFile, setSampleExamFile] = useState<UploadResult | null>(null);
  const [sampleExamText, setSampleExamText] = useState('');

  // Additional notes
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Exam options
  const [numQuestions, setNumQuestions] = useState('10');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const [generating, setGenerating] = useState(false);

  // --- Material handlers ---
  const handlePickMaterialDoc = async () => {
    try {
      const file = await pickDocument();
      if (file) {
        setMaterialFiles((prev) => [...prev, file]);
        const text = await extractTextFromFile(file);
        setTextContent((prev) => (prev ? prev + '\n\n' + text : text));
      }
    } catch (err) {
      Alert.alert(t('common.error'), String(err));
    }
  };

  const handlePickMaterialImage = async (useCamera = false) => {
    try {
      const file = await pickImage(useCamera);
      if (file) {
        setMaterialFiles((prev) => [...prev, file]);
        setTextContent((prev) =>
          prev ? prev + `\n\n[${file.name}]` : `[${file.name}]`
        );
      }
    } catch (err) {
      Alert.alert(t('common.error'), String(err));
    }
  };

  const removeMaterialFile = (index: number) => {
    setMaterialFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // --- Sample exam handlers ---
  const handlePickSampleExam = async () => {
    try {
      const file = await pickDocument();
      if (file) {
        setSampleExamFile(file);
        const text = await extractTextFromFile(file);
        setSampleExamText(text);
      }
    } catch (err) {
      Alert.alert(t('common.error'), String(err));
    }
  };

  const removeSampleExam = () => {
    setSampleExamFile(null);
    setSampleExamText('');
  };

  // --- Question types toggle ---
  const questionTypeOptions = [
    { key: 'multiple_choice', label: t('upload.multipleChoice') },
    { key: 'true_false', label: t('upload.trueFalse') },
    { key: 'short_answer', label: t('upload.shortAnswer') },
    { key: 'essay', label: t('upload.essay') },
  ];

  const toggleQuestionType = (key: string) => {
    setSelectedTypes((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // --- Generate ---
  const handleGenerate = async () => {
    if (!textContent.trim()) {
      Alert.alert(t('common.error'), t('upload.materialRequired'));
      return;
    }
    if (!user) return;

    setGenerating(true);
    try {
      const examData = await generateExam({
        material: textContent,
        sampleExam: sampleExamText || undefined,
        additionalNotes: additionalNotes.trim() || undefined,
        numQuestions: parseInt(numQuestions, 10) || 10,
        difficulty,
        questionTypes: selectedTypes.length > 0 ? selectedTypes : undefined,
        language,
      });

      const examId = await saveExam({
        ...examData,
        userId: user.uid,
        createdAt: new Date().toISOString(),
        sourceType: materialFiles.length > 0 ? 'file' : 'text',
        sourceName: materialFiles[0]?.name,
      });

      // Reset form
      setTextContent('');
      setMaterialFiles([]);
      setSampleExamFile(null);
      setSampleExamText('');
      setAdditionalNotes('');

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

  // --- File chip component ---
  const FileChip = ({
    file,
    onRemove,
  }: {
    file: UploadResult;
    onRemove: () => void;
  }) => (
    <View style={[styles.fileChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Ionicons
        name={getFileIcon(file.type) as keyof typeof Ionicons.glyphMap}
        size={18}
        color={Colors.primary}
      />
      <View style={{ flex: 1 }}>
        <Text style={[styles.fileChipName, { color: colors.text }]} numberOfLines={1}>
          {file.name}
        </Text>
        <Text style={[styles.fileChipType, { color: colors.textSecondary }]}>
          {getFileTypeLabel(file.type)}
        </Text>
      </View>
      <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  // --- Section header ---
  const SectionHeader = ({
    icon,
    title,
    subtitle,
    iconColor,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    iconColor?: string;
  }) => (
    <View style={[styles.sectionHeaderRow, rtl && { flexDirection: 'row-reverse' }]}>
      <View style={[styles.sectionIconBg, { backgroundColor: (iconColor || Colors.primary) + '15' }]}>
        <Ionicons name={icon} size={20} color={iconColor || Colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.sectionTitle, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
            {subtitle}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>

        {/* ===== SECTION 1: Study Material ===== */}
        <SectionHeader
          icon="book"
          title={t('upload.materialTitle')}
          subtitle={t('upload.materialDesc')}
        />

        {/* Upload buttons */}
        <View style={[styles.uploadRow, rtl && { flexDirection: 'row-reverse' }]}>
          <TouchableOpacity
            style={[styles.uploadBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handlePickMaterialDoc}
          >
            <Ionicons name="document-attach" size={22} color={Colors.primary} />
            <Text style={[styles.uploadBtnText, { color: colors.text }]}>{t('upload.uploadDocument')}</Text>
            <Text style={[styles.uploadBtnHint, { color: colors.textSecondary }]}>{t('upload.supportedFormats')}</Text>
          </TouchableOpacity>
          <View style={styles.uploadSmallCol}>
            <TouchableOpacity
              style={[styles.uploadBtnSmall, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => handlePickMaterialImage(false)}
            >
              <Ionicons name="images" size={20} color={Colors.primary} />
              <Text style={[styles.uploadSmallText, { color: colors.text }]}>{t('upload.chooseFromLibrary')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.uploadBtnSmall, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => handlePickMaterialImage(true)}
            >
              <Ionicons name="camera" size={20} color={Colors.primary} />
              <Text style={[styles.uploadSmallText, { color: colors.text }]}>{t('upload.takePhoto')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Uploaded files list */}
        {materialFiles.length > 0 && (
          <View style={styles.filesList}>
            {materialFiles.map((file, idx) => (
              <FileChip key={`${file.name}-${idx}`} file={file} onRemove={() => removeMaterialFile(idx)} />
            ))}
          </View>
        )}

        {/* Paste text */}
        <Text style={[styles.labelText, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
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
          numberOfLines={6}
          textAlignVertical="top"
        />

        {/* ===== SECTION 2: Sample Exam ===== */}
        <View style={styles.sectionDivider} />
        <SectionHeader
          icon="school"
          title={t('upload.sampleExamTitle')}
          subtitle={t('upload.sampleExamDesc')}
          iconColor="#8B5CF6"
        />

        {sampleExamFile ? (
          <FileChip file={sampleExamFile} onRemove={removeSampleExam} />
        ) : (
          <Button
            title={t('upload.uploadSampleExam')}
            onPress={handlePickSampleExam}
            variant="outline"
            icon={<Ionicons name="document" size={18} color={Colors.primary} />}
            style={{ marginBottom: 12 }}
          />
        )}

        <TextInput
          style={[
            styles.textAreaSmall,
            {
              backgroundColor: colors.inputBackground,
              color: colors.text,
              borderColor: colors.border,
              textAlign: rtl ? 'right' : 'left',
              writingDirection: rtl ? 'rtl' : 'ltr',
            },
          ]}
          placeholder={t('upload.sampleExamPlaceholder')}
          placeholderTextColor={colors.textSecondary}
          value={sampleExamText}
          onChangeText={setSampleExamText}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* ===== SECTION 3: Additional Notes ===== */}
        <View style={styles.sectionDivider} />
        <SectionHeader
          icon="chatbox-ellipses"
          title={t('upload.notesTitle')}
          iconColor="#F59E0B"
        />

        <TextInput
          style={[
            styles.textAreaSmall,
            {
              backgroundColor: colors.inputBackground,
              color: colors.text,
              borderColor: colors.border,
              textAlign: rtl ? 'right' : 'left',
              writingDirection: rtl ? 'rtl' : 'ltr',
            },
          ]}
          placeholder={t('upload.notesPlaceholder')}
          placeholderTextColor={colors.textSecondary}
          value={additionalNotes}
          onChangeText={setAdditionalNotes}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        {/* ===== SECTION 4: Exam Options ===== */}
        <View style={styles.sectionDivider} />
        <SectionHeader
          icon="options"
          title={t('upload.stepOptions')}
          iconColor="#10B981"
        />

        {/* Number of questions */}
        <Text style={[styles.labelText, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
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

        {/* Difficulty */}
        <Text style={[styles.labelText, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('upload.difficulty')}
        </Text>
        <View style={[styles.optionsRow, rtl && { flexDirection: 'row-reverse' }]}>
          {difficultyOptions.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.optionChip,
                { borderColor: colors.border },
                difficulty === opt.key && { backgroundColor: Colors.primary, borderColor: Colors.primary },
              ]}
              onPress={() => setDifficulty(opt.key)}
            >
              <Text
                style={[
                  styles.optionChipText,
                  { color: difficulty === opt.key ? '#fff' : colors.text },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Question types */}
        <Text style={[styles.labelText, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
          {t('upload.questionTypes')}
        </Text>
        <View style={[styles.optionsRow, { flexWrap: 'wrap' }, rtl && { flexDirection: 'row-reverse' }]}>
          {questionTypeOptions.map((opt) => {
            const isSelected = selectedTypes.includes(opt.key);
            return (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.optionChip,
                  { borderColor: colors.border },
                  isSelected && { backgroundColor: Colors.primary, borderColor: Colors.primary },
                ]}
                onPress={() => toggleQuestionType(opt.key)}
              >
                <Text
                  style={[
                    styles.optionChipText,
                    { color: isSelected ? '#fff' : colors.text },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ===== Generate Button ===== */}
        <TouchableOpacity
          style={[
            styles.generateButton,
            { backgroundColor: !textContent.trim() || generating ? colors.border : Colors.primary },
          ]}
          onPress={handleGenerate}
          disabled={!textContent.trim() || generating}
          activeOpacity={0.85}
        >
          {generating ? (
            <View style={styles.generatingContent}>
              <Ionicons name="sync" size={22} color="#fff" />
              <Text style={styles.generateText}>{t('upload.generating')}</Text>
            </View>
          ) : (
            <View style={styles.generatingContent}>
              <Ionicons name="sparkles" size={22} color="#fff" />
              <Text style={styles.generateText}>{t('upload.generate')}</Text>
            </View>
          )}
        </TouchableOpacity>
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
    paddingBottom: 40,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  sectionIconBg: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
    opacity: 0.5,
  },
  uploadRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  uploadBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  uploadBtnText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  uploadBtnHint: {
    fontSize: 10,
    textAlign: 'center',
  },
  uploadSmallCol: {
    gap: 10,
    flex: 1,
  },
  uploadBtnSmall: {
    flex: 1,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  uploadSmallText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  filesList: {
    gap: 8,
    marginBottom: 14,
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
    marginBottom: 4,
  },
  fileChipName: {
    fontSize: 13,
    fontWeight: '500',
  },
  fileChipType: {
    fontSize: 11,
  },
  labelText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    minHeight: 140,
    marginBottom: 16,
    lineHeight: 20,
  },
  textAreaSmall: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    minHeight: 90,
    marginBottom: 8,
    lineHeight: 20,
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
    fontWeight: '600',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  optionChip: {
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  optionChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  generateButton: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    elevation: 3,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  generatingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  generateText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
