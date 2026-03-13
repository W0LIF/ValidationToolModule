import { Term } from '../context/AppContext';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const IT_KEYWORDS = [
  'api', 'algorithm', 'backend', 'frontend', 'database', 'server', 'client',
  'framework', 'library', 'interface', 'protocol', 'authentication', 'authorization',
  'encryption', 'debugging', 'deployment', 'container', 'microservice', 'cloud',
  'repository', 'version', 'commit', 'merge', 'branch', 'refactoring', 'testing',
  'integration', 'continuous', 'agile', 'scrum', 'sprint', 'devops', 'pipeline',
  'kubernetes', 'docker', 'react', 'angular', 'vue', 'node', 'python', 'java',
  'javascript', 'typescript', 'html', 'css', 'sql', 'nosql', 'mongodb', 'postgresql',
  'redis', 'cache', 'optimization', 'performance', 'scalability', 'architecture',
  'rest', 'graphql', 'websocket', 'http', 'https', 'tcp', 'udp', 'dns', 'cdn',
  'load balancer', 'proxy', 'firewall', 'vpc', 'aws', 'azure', 'gcp', 'ci/cd',
  'алгоритм', 'база данных', 'сервер', 'клиент', 'интерфейс', 'протокол',
  'аутентификация', 'авторизация', 'шифрование', 'отладка', 'развертывание',
  'контейнер', 'микросервис', 'облако', 'репозиторий', 'версия', 'коммит',
  'рефакторинг', 'тестирование', 'интеграция', 'архитектура', 'оптимизация',
  'производительность', 'масштабируемость', 'кэш', 'программирование', 'код',
];

export async function extractTerms(text: string): Promise<Term[]> {
  if (import.meta.env.VITE_USE_BACKEND === 'true') {
    try {
      const response = await fetch('/api/extract_terms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      return data.terms;
    } catch (error) {
      console.error('Backend extraction failed, falling back to client-side:', error);
      // Fall back to client-side
    }
  }

  // Client-side implementation - improved term extraction
  const terms: Term[] = [];

  // Extract potential IT terms using various patterns
  const patterns = [
    // CamelCase words
    /\b[a-z]+[A-Z][a-zA-Z]*\b/g,
    // Words with numbers
    /\b[a-zа-яё]*\d+[a-zа-яё]*\b/gi,
    // Acronyms (all caps, 2-5 letters)
    /\b[A-ZА-ЯЁ]{2,5}\b/g,
    // Compound words with hyphens
    /\b[a-zа-яё]+-[a-zа-яё]+\b/gi,
    // Known IT keywords
    new RegExp(`\\b(${IT_KEYWORDS.join('|')})\\b`, 'gi'),
  ];

  const foundTerms = new Set<string>();

  patterns.forEach(pattern => {
    const matches = text.match(pattern) || [];
    matches.forEach(match => {
      const normalized = match.toLowerCase().trim();
      if (normalized.length >= 2 && !foundTerms.has(normalized)) {
        foundTerms.add(normalized);
      }
    });
  });

  // Also extract noun phrases (simple approximation: consecutive capitalized words)
  const nounPhrases = text.match(/\b[A-ZА-ЯЁ][a-zа-яё]*(?:\s+[A-ZА-ЯЁ][a-zа-яё]*){0,3}\b/g) || [];
  nounPhrases.forEach(phrase => {
    const normalized = phrase.toLowerCase().trim();
    if (normalized.length >= 3 && normalized.split(' ').length <= 4) {
      foundTerms.add(normalized);
    }
  });

  // Process found terms
  foundTerms.forEach(term => {
    // Find contexts
    const contexts: string[] = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);

    sentences.forEach(sentence => {
      if (sentence.toLowerCase().includes(term) && contexts.length < 3) {
        contexts.push(sentence.trim());
      }
    });

    // Calculate frequency
    const frequency = (text.toLowerCase().match(new RegExp(`\\b${escapeRegex(term)}\\b`, 'g')) || []).length;

    const relevance = calculateITRelevance(term);

    terms.push({
      term,
      frequency,
      contexts,
      relevance,
    });
  });

  // Sort by relevance and frequency
  return terms
    .filter(t => (t.relevance || 0) > 0.1) // Only terms with some relevance
    .sort((a, b) => {
      const scoreA = a.frequency * (a.relevance || 0);
      const scoreB = b.frequency * (b.relevance || 0);
      return scoreB - scoreA;
    })
    .slice(0, 50); // Top 50 terms
}

export function calculateITRelevance(term: string): number {
  const lowerTerm = term.toLowerCase();
  
  // Check exact match
  if (IT_KEYWORDS.includes(lowerTerm)) {
    return 1.0;
  }
  
  // Check partial match
  for (const keyword of IT_KEYWORDS) {
    if (lowerTerm.includes(keyword) || keyword.includes(lowerTerm)) {
      return 0.7;
    }
  }
  
  // Check for technical patterns
  if (/^[a-z]+([A-Z][a-z]+)+$/.test(term)) { // camelCase
    return 0.6;
  }
  if (/^[A-Z_]+$/.test(term)) { // CONSTANT_CASE
    return 0.6;
  }
  if (/\d/.test(term)) { // Contains numbers
    return 0.5;
  }
  
  return 0.3; // Default low relevance
}

export function findContexts(text: string, term: string, maxContexts: number = 5): string[] {
  const contexts: string[] = [];
  const sentences = text.split(/[.!?]+/);
  
  const regex = new RegExp(`\\b${term}\\b`, 'gi');
  
  for (const sentence of sentences) {
    if (regex.test(sentence)) {
      contexts.push(sentence.trim());
      if (contexts.length >= maxContexts) break;
    }
  }
  
  return contexts;
}

export async function calculateMetrics(extractedTerms: Term[], referenceTerms: string[]) {
  if (import.meta.env.VITE_USE_BACKEND === 'true') {
    try {
      const response = await fetch('/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ extractedTerms, referenceTerms }),
      });
      const data = await response.json();
      return data.metrics;
    } catch (error) {
      console.error('Backend validation failed, falling back to client-side:', error);
      // Fall back to client-side
    }
  }

  const extractedSet = new Set(extractedTerms.map(t => t.term.toLowerCase()));
  const referenceSet = new Set(referenceTerms.map(t => t.toLowerCase()));
  
  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;
  
  extractedSet.forEach(term => {
    if (referenceSet.has(term)) {
      truePositives++;
    } else {
      falsePositives++;
    }
  });
  
  referenceSet.forEach(term => {
    if (!extractedSet.has(term)) {
      falseNegatives++;
    }
  });
  
  const precision = truePositives / (truePositives + falsePositives) || 0;
  const recall = truePositives / (truePositives + falseNegatives) || 0;
  const f1 = (2 * precision * recall) / (precision + recall) || 0;
  
  return {
    precision,
    recall,
    f1,
    truePositives,
    falsePositives,
    falseNegatives,
  };
}