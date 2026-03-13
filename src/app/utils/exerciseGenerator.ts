import { Term, Exercise } from '../context/AppContext';

// Функция для извлечения осмысленного предложения с термином
function extractSentenceWithTerm(term: string, text: string): string {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const termRegex = new RegExp(`\\b${escapeRegex(term)}\\b`, 'i');
  
  for (const sentence of sentences) {
    if (termRegex.test(sentence)) {
      return sentence.trim();
    }
  }
  
  return sentences[0]?.trim() || text.substring(0, 150);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Генерация определения на основе контекста
function generateDefinition(term: Term): string {
  if (term.contexts.length === 0) {
    return `Термин из области информационных технологий`;
  }
  
  // Берем контекст и создаем из него определение
  const context = term.contexts[0];
  const sentences = context.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  if (sentences.length > 0) {
    let definition = sentences[0].trim();
    // Удаляем сам термин из определения если он там есть
    definition = definition.replace(new RegExp(`\\b${escapeRegex(term.term)}\\b`, 'gi'), '...');
    
    // Ограничиваем длину
    if (definition.length > 120) {
      definition = definition.substring(0, 120) + '...';
    }
    
    return definition;
  }
  
  return `Компонент, связанный с ${term.term.substring(0, 20)}`;
}

export function generateFillBlankExercises(terms: Term[], sourceText: string): Exercise[] {
  const exercises: Exercise[] = [];
  
  // Фильтруем термины с контекстами
  const termsWithContext = terms.filter(t => t.contexts && t.contexts.length > 0);
  const selectedTerms = termsWithContext.slice(0, 10);
  
  selectedTerms.forEach((term, index) => {
    // Используем первый контекст или извлекаем из исходного текста
    let context = term.contexts[0];
    if (!context) {
      context = extractSentenceWithTerm(term.term, sourceText);
    }
    
    // Заменяем термин на пропуск
    const blankedSentence = context.replace(
      new RegExp(`\\b${escapeRegex(term.term)}\\b`, 'i'),
      '___________'
    );
    
    // Проверяем что замена произошла
    if (blankedSentence !== context && blankedSentence.includes('___________')) {
      exercises.push({
        id: `fill-blank-${index}`,
        type: 'fill-blank',
        question: `Заполните пропуск в предложении: "${blankedSentence}"`,
        correctAnswer: term.term.toLowerCase(),
        term: term.term,
      });
    }
  });
  
  return exercises;
}

export function generateMatchingExercises(terms: Term[]): Exercise[] {
  const exercises: Exercise[] = [];
  
  // Выбираем термины с хорошими контекстами
  const termsWithGoodContext = terms
    .filter(t => t.contexts && t.contexts.length > 0 && t.contexts[0].length > 20)
    .slice(0, 5);
  
  termsWithGoodContext.forEach((term, index) => {
    const correctDefinition = generateDefinition(term);
    
    // Создаем варианты ответов из других терминов
    const otherTerms = termsWithGoodContext.filter(t => t.term !== term.term);
    const options = [
      correctDefinition,
      ...otherTerms.slice(0, 3).map(t => generateDefinition(t))
    ];
    
    // Перемешиваем опции
    const shuffledOptions = options.sort(() => Math.random() - 0.5);
    
    exercises.push({
      id: `matching-${index}`,
      type: 'matching',
      question: `Выберите правильное определение для термина "${term.term}":`,
      options: shuffledOptions,
      correctAnswer: correctDefinition,
      term: term.term,
    });
  });
  
  return exercises;
}

export function generateMultipleChoiceExercises(terms: Term[]): Exercise[] {
  const exercises: Exercise[] = [];
  
  // Выбираем термины с контекстами
  const termsWithContext = terms
    .filter(t => t.contexts && t.contexts.length > 0)
    .slice(0, 10);
  
  termsWithContext.forEach((term, index) => {
    // Создаем вопрос на основе контекста
    const context = term.contexts[0];
    const sentences = context.split(/[.!?]+/).filter(s => s.trim().length > 10);
    
    if (sentences.length > 0) {
      const sentence = sentences[0].trim();
      
      // Создаем варианты ответов
      const correctAnswer = term.term;
      const wrongTerms = terms
        .filter(t => t.term !== term.term)
        .slice(index, index + 3)
        .map(t => t.term);
      
      const allOptions = [correctAnswer, ...wrongTerms].sort(() => Math.random() - 0.5);
      
      // Создаем вопрос
      const blankedQuestion = sentence.replace(
        new RegExp(`\\b${escapeRegex(term.term)}\\b`, 'i'),
        '___'
      );
      
      exercises.push({
        id: `multiple-choice-${index}`,
        type: 'multiple-choice',
        question: `Какой термин пропущен в предложении: "${blankedQuestion}"?`,
        options: allOptions,
        correctAnswer: correctAnswer,
        term: term.term,
      });
    }
  });
  
  return exercises;
}

export async function generateAllExercises(terms: Term[]): Promise<Exercise[]> {
  const exercises: Exercise[] = [];

  terms.slice(0, 10).forEach((term, index) => {
    const difficulty = index % 3; // 0: easy, 1: medium, 2: hard

    // Fill in the blank - different difficulties
    if (difficulty === 0) {
      // Easy: simple fill-blank
      exercises.push({
        id: `fill-blank-easy-${index}`,
        type: 'fill-blank',
        question: `Fill in the blank: In IT, ___________ is a fundamental concept.`,
        correctAnswer: term.term,
        term: term.term,
      });
    } else if (difficulty === 1) {
      // Medium: more specific
      exercises.push({
        id: `fill-blank-med-${index}`,
        type: 'fill-blank',
        question: `Complete the term: The technology known as ___________ is widely used in software development.`,
        correctAnswer: term.term,
        term: term.term,
      });
    } else {
      // Hard: contextual
      exercises.push({
        id: `fill-blank-hard-${index}`,
        type: 'fill-blank',
        question: `What IT term fits here: ___________ refers to the process of managing and organizing data.`,
        correctAnswer: term.term,
        term: term.term,
      });
    }

    // Multiple choice - different difficulties
    const options = [term.term];
    const otherTerms = terms.filter(t => t.term !== term.term).slice(0, 3).map(t => t.term);
    options.push(...otherTerms);
    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    if (difficulty === 0) {
      // Easy: direct question
      exercises.push({
        id: `mc-easy-${index}`,
        type: 'multiple-choice',
        question: `Which of the following is an IT term?`,
        options,
        correctAnswer: term.term,
        term: term.term,
      });
    } else if (difficulty === 1) {
      // Medium: definition-based
      exercises.push({
        id: `mc-med-${index}`,
        type: 'multiple-choice',
        question: `What does this term refer to in computer science?`,
        options,
        correctAnswer: term.term,
        term: term.term,
      });
    } else {
      // Hard: application-based
      exercises.push({
        id: `mc-hard-${index}`,
        type: 'multiple-choice',
        question: `Which technology is commonly associated with modern software systems?`,
        options,
        correctAnswer: term.term,
        term: term.term,
      });
    }

    // Matching for medium/hard terms
    if (difficulty >= 1) {
      const correctDefinition = `A key concept in IT related to ${term.term}`;
      const options = [
        correctDefinition,
        `An outdated technology no longer used`,
        `A hardware component`,
        `A programming language`
      ];

      exercises.push({
        id: `matching-${index}`,
        type: 'matching',
        question: `Match the term "${term.term}" with its description:`,
        options,
        correctAnswer: correctDefinition,
        term: term.term,
      });
    }
  });

  return exercises;
}