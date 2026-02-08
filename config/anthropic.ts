// Claude API configuration
// IMPORTANT: In production, API calls should go through your backend server
// Never expose API keys in client-side code
export const CLAUDE_CONFIG = {
  model: 'claude-sonnet-4-20250514',
  maxTokens: 4096,
  // The API key should be stored securely on your backend
  // This is a placeholder for development
  apiEndpoint: process.env.EXPO_PUBLIC_CLAUDE_API_ENDPOINT || 'https://api.anthropic.com/v1/messages',
};

export const EXAM_GENERATION_PROMPT = `You are an expert exam creator. Based on the provided study material, generate a comprehensive exam.

Instructions:
- Create questions that test understanding, not just memorization
- Include a mix of question types: multiple choice, true/false, short answer, and essay questions
- Provide clear, unambiguous questions
- Include an answer key at the end
- Format the output in a structured JSON format

Output format:
{
  "title": "Exam title",
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice" | "true_false" | "short_answer" | "essay",
      "question": "Question text",
      "options": ["A", "B", "C", "D"] (for multiple choice only),
      "correctAnswer": "The correct answer",
      "points": number,
      "explanation": "Brief explanation of the answer"
    }
  ],
  "totalPoints": number,
  "estimatedTime": "minutes"
}`;
