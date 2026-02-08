import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Exam } from './exam';

function generateExamHTML(exam: Exam, showAnswers: boolean, direction: 'ltr' | 'rtl'): string {
  const questionTypeName = (type: string) => {
    const names: Record<string, string> = {
      multiple_choice: direction === 'rtl' ? 'רב ברירה' : 'Multiple Choice',
      true_false: direction === 'rtl' ? 'נכון/לא נכון' : 'True/False',
      short_answer: direction === 'rtl' ? 'תשובה קצרה' : 'Short Answer',
      essay: direction === 'rtl' ? 'חיבור' : 'Essay',
    };
    return names[type] || type;
  };

  const questionsHTML = exam.questions
    .map(
      (q, i) => `
    <div class="question">
      <div class="question-header">
        <span class="question-number">${i + 1}.</span>
        <span class="question-type">(${questionTypeName(q.type)} - ${q.points} ${direction === 'rtl' ? 'נקודות' : 'points'})</span>
      </div>
      <p class="question-text">${q.question}</p>
      ${
        q.options
          ? `<div class="options">
          ${q.options.map((opt, j) => `<div class="option">${String.fromCharCode(65 + j)}. ${opt}</div>`).join('')}
        </div>`
          : q.type === 'short_answer'
            ? '<div class="answer-line"></div>'
            : '<div class="answer-lines"><div class="answer-line"></div><div class="answer-line"></div><div class="answer-line"></div></div>'
      }
      ${
        showAnswers
          ? `<div class="answer">
          <strong>${direction === 'rtl' ? 'תשובה' : 'Answer'}:</strong> ${q.correctAnswer}
          <br/><em>${q.explanation}</em>
        </div>`
          : ''
      }
    </div>
  `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html dir="${direction}">
    <head>
      <meta charset="utf-8" />
      <style>
        body {
          font-family: Arial, Helvetica, sans-serif;
          direction: ${direction};
          padding: 40px;
          color: #333;
          line-height: 1.6;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #4A90D9;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .header h1 {
          color: #4A90D9;
          margin-bottom: 5px;
        }
        .header .meta {
          color: #666;
          font-size: 14px;
        }
        .question {
          margin-bottom: 25px;
          padding: 15px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          page-break-inside: avoid;
        }
        .question-header {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 8px;
        }
        .question-number {
          font-weight: bold;
          font-size: 18px;
          color: #4A90D9;
        }
        .question-type {
          font-size: 12px;
          color: #888;
        }
        .question-text {
          font-size: 16px;
          margin-bottom: 10px;
        }
        .options {
          padding-${direction === 'rtl' ? 'right' : 'left'}: 20px;
        }
        .option {
          margin-bottom: 5px;
          font-size: 14px;
        }
        .answer-line {
          border-bottom: 1px solid #ccc;
          height: 30px;
          margin-bottom: 5px;
        }
        .answer {
          margin-top: 10px;
          padding: 10px;
          background-color: #f0f7ff;
          border-radius: 5px;
          font-size: 14px;
          border-${direction === 'rtl' ? 'right' : 'left'}: 3px solid #4A90D9;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #888;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${exam.title}</h1>
        <div class="meta">
          ${exam.questions.length} ${direction === 'rtl' ? 'שאלות' : 'Questions'} |
          ${exam.totalPoints} ${direction === 'rtl' ? 'נקודות' : 'Points'} |
          ${exam.estimatedTime} ${direction === 'rtl' ? 'דקות' : 'minutes'}
        </div>
      </div>
      ${questionsHTML}
      <div class="footer">
        ${direction === 'rtl' ? 'נוצר עם ExamAI' : 'Generated with ExamAI'}
      </div>
    </body>
    </html>
  `;
}

export async function generatePDF(exam: Exam, showAnswers: boolean, rtl: boolean): Promise<string> {
  const html = generateExamHTML(exam, showAnswers, rtl ? 'rtl' : 'ltr');
  const { uri } = await Print.printToFileAsync({ html });
  return uri;
}

export async function sharePDF(uri: string): Promise<void> {
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share Exam PDF',
    });
  }
}
