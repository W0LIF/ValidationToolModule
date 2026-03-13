import { Term, Exercise, ValidationMetrics } from '../context/AppContext';

export function exportToJSON(data: {
  sourceText?: string;
  terms?: Term[];
  exercises?: Exercise[];
  metrics?: ValidationMetrics | null;
  referenceTerms?: string[];
}): string {
  return JSON.stringify(data, null, 2);
}

export function exportToText(data: {
  sourceText?: string;
  terms?: Term[];
  exercises?: Exercise[];
  metrics?: ValidationMetrics | null;
  referenceTerms?: string[];
}): string {
  let text = '=== ОТЧЕТ АНАЛИЗА ТЕКСТА ===\n\n';
  
  if (data.sourceText) {
    text += `ИСХОДНЫЙ ТЕКСТ:\n${data.sourceText.substring(0, 500)}...\n\n`;
  }
  
  if (data.terms && data.terms.length > 0) {
    text += `ИЗВЛЕЧЕННЫЕ ТЕРМИНЫ (${data.terms.length}):\n`;
    data.terms.forEach((term, index) => {
      text += `${index + 1}. ${term.term} (частота: ${term.frequency}, релевантность: ${(term.relevance || 0).toFixed(2)})\n`;
    });
    text += '\n';
  }
  
  if (data.exercises && data.exercises.length > 0) {
    text += `УПРАЖНЕНИЯ (${data.exercises.length}):\n`;
    data.exercises.forEach((exercise, index) => {
      text += `${index + 1}. [${exercise.type}] ${exercise.question}\n`;
      text += `   Правильный ответ: ${exercise.correctAnswer}\n`;
    });
    text += '\n';
  }
  
  if (data.metrics) {
    text += 'МЕТРИКИ ВАЛИДАЦИИ:\n';
    text += `Precision: ${(data.metrics.precision * 100).toFixed(2)}%\n`;
    text += `Recall: ${(data.metrics.recall * 100).toFixed(2)}%\n`;
    text += `F1 Score: ${(data.metrics.f1 * 100).toFixed(2)}%\n`;
    text += `True Positives: ${data.metrics.truePositives}\n`;
    text += `False Positives: ${data.metrics.falsePositives}\n`;
    text += `False Negatives: ${data.metrics.falseNegatives}\n`;
  }
  
  return text;
}

export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
