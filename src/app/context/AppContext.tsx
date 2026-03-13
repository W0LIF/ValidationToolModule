import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Term {
  term: string;
  frequency: number;
  contexts: string[];
  relevance?: number;
}

export interface Exercise {
  id: string;
  type: 'fill-blank' | 'matching' | 'multiple-choice';
  question: string;
  options?: string[];
  correctAnswer: string;
  term?: string;
}

export interface ValidationMetrics {
  precision: number;
  recall: number;
  f1: number;
  truePositives: number;
  falsePositives: number;
  falseNegatives: number;
}

interface AppContextType {
  sourceText: string;
  setSourceText: (text: string) => void;
  extractedTerms: Term[];
  setExtractedTerms: (terms: Term[]) => void;
  referenceTerms: string[];
  setReferenceTerms: (terms: string[]) => void;
  exercises: Exercise[];
  setExercises: (exercises: Exercise[]) => void;
  validationMetrics: ValidationMetrics | null;
  setValidationMetrics: (metrics: ValidationMetrics | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const loadFromStorage = (key: string, defaultValue: any) => {
    try {
      const item = sessionStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  const [sourceText, setSourceText] = useState<string>(() => loadFromStorage('sourceText', ''));
  const [extractedTerms, setExtractedTerms] = useState<Term[]>(() => loadFromStorage('extractedTerms', []));
  const [referenceTerms, setReferenceTerms] = useState<string[]>(() => loadFromStorage('referenceTerms', []));
  const [exercises, setExercises] = useState<Exercise[]>(() => loadFromStorage('exercises', []));
  const [validationMetrics, setValidationMetrics] = useState<ValidationMetrics | null>(() => loadFromStorage('validationMetrics', null));

  useEffect(() => {
    sessionStorage.setItem('sourceText', JSON.stringify(sourceText));
  }, [sourceText]);

  useEffect(() => {
    sessionStorage.setItem('extractedTerms', JSON.stringify(extractedTerms));
  }, [extractedTerms]);

  useEffect(() => {
    sessionStorage.setItem('referenceTerms', JSON.stringify(referenceTerms));
  }, [referenceTerms]);

  useEffect(() => {
    sessionStorage.setItem('exercises', JSON.stringify(exercises));
  }, [exercises]);

  useEffect(() => {
    sessionStorage.setItem('validationMetrics', JSON.stringify(validationMetrics));
  }, [validationMetrics]);

  return (
    <AppContext.Provider
      value={{
        sourceText,
        setSourceText,
        extractedTerms,
        setExtractedTerms,
        referenceTerms,
        setReferenceTerms,
        exercises,
        setExercises,
        validationMetrics,
        setValidationMetrics,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
