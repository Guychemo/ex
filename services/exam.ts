import { collection, addDoc, getDocs, query, where, orderBy, deleteDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { CLAUDE_CONFIG, EXAM_GENERATION_PROMPT } from '../config/anthropic';

export interface ExamQuestion {
  id: number;
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay';
  question: string;
  options?: string[];
  correctAnswer: string;
  points: number;
  explanation: string;
}

export interface Exam {
  id?: string;
  userId: string;
  title: string;
  questions: ExamQuestion[];
  totalPoints: number;
  estimatedTime: string;
  createdAt: string;
  sourceType: 'text' | 'file';
  sourceName?: string;
}

export interface GenerateExamOptions {
  material: string;
  sampleExam?: string;
  additionalNotes?: string;
  numQuestions?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  questionTypes?: string[];
  language?: string;
}

export async function generateExam(options: GenerateExamOptions): Promise<Omit<Exam, 'id' | 'userId' | 'createdAt' | 'sourceType'>> {
  const { material, sampleExam, additionalNotes, numQuestions = 10, difficulty = 'medium', questionTypes, language = 'he' } = options;

  const languageInstruction = {
    he: 'Generate the exam in Hebrew.',
    en: 'Generate the exam in English.',
    ar: 'Generate the exam in Arabic.',
  }[language] || 'Generate the exam in English.';

  const typesInstruction = questionTypes?.length
    ? `Include only these question types: ${questionTypes.join(', ')}`
    : 'Include a mix of question types';

  const sampleExamSection = sampleExam
    ? `\n\nSample exam for style reference (mimic the style, question types, and formatting of this exam):\n${sampleExam}`
    : '';

  const notesSection = additionalNotes
    ? `\n\nAdditional instructions from the user:\n${additionalNotes}`
    : '';

  const prompt = `${EXAM_GENERATION_PROMPT}

Additional instructions:
- Generate exactly ${numQuestions} questions
- Difficulty level: ${difficulty}
- ${typesInstruction}
- ${languageInstruction}
${sampleExamSection}
${notesSection}

Study material:
${material}`;

  // NOTE: In production, this API call should go through your backend server
  // to keep the API key secure. This is a client-side implementation for development.
  const response = await fetch(CLAUDE_CONFIG.apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_CLAUDE_API_KEY || '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: CLAUDE_CONFIG.model,
      max_tokens: CLAUDE_CONFIG.maxTokens,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  const data = await response.json();
  const content = data.content[0].text;

  // Extract JSON from the response
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse exam data from AI response');
  }

  const examData = JSON.parse(jsonMatch[0]);
  return {
    title: examData.title,
    questions: examData.questions,
    totalPoints: examData.totalPoints,
    estimatedTime: examData.estimatedTime,
  };
}

export async function saveExam(exam: Omit<Exam, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'exams'), exam);
  return docRef.id;
}

export async function getUserExams(userId: string): Promise<Exam[]> {
  const q = query(
    collection(db, 'exams'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Exam[];
}

export async function getExam(examId: string): Promise<Exam | null> {
  const docSnap = await getDoc(doc(db, 'exams', examId));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Exam;
}

export async function deleteExam(examId: string): Promise<void> {
  await deleteDoc(doc(db, 'exams', examId));
}
