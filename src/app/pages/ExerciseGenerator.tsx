import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAppContext } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { generateAllExercises } from '../utils/exerciseGenerator';
import { toast } from 'sonner';
import { BookOpen, CircleCheck, ArrowRight, AlertCircle, Plus, Edit, Trash2 } from 'lucide-react';
import { ExerciseModal } from '../components/ExerciseModal';
import { Exercise } from '../context/AppContext';

export default function ExerciseGenerator() {
  const navigate = useNavigate();
  const { extractedTerms, exercises, setExercises } = useAppContext();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  
  useEffect(() => {
    if (extractedTerms.length === 0) {
      toast.error('Сначала обработайте текст');
      navigate('/process');
    }
  }, [extractedTerms, navigate]);
  
  const handleGenerate = async () => {
    try {
      const generated = await generateAllExercises(extractedTerms);
      setExercises(generated);
      toast.success(`Создано ${generated.length} упражнений`);
    } catch (error) {
      toast.error('Ошибка генерации упражнений');
      console.error(error);
    }
  };

  const handleAddExercise = () => {
    setEditingExercise(null);
    setIsModalOpen(true);
  };

  const handleEditExercise = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setIsModalOpen(true);
  };

  const handleDeleteExercise = (exerciseId: string) => {
    setExercises(exercises.filter(e => e.id !== exerciseId));
    toast.success('Упражнение удалено');
  };

  const handleSaveExercise = (exercise: Exercise) => {
    if (editingExercise) {
      // Edit
      setExercises(exercises.map(e => e.id === exercise.id ? exercise : e));
      toast.success('Упражнение обновлено');
    } else {
      // Add
      setExercises([...exercises, exercise]);
      toast.success('Упражнение добавлено');
    }
  };
  
  const fillBlankExercises = exercises.filter(e => e.type === 'fill-blank');
  const matchingExercises = exercises.filter(e => e.type === 'matching');
  const multipleChoiceExercises = exercises.filter(e => e.type === 'multiple-choice');
  
  const checkAnswer = (exerciseId: string, answer: string) => {
    setSelectedAnswers(prev => ({ ...prev, [exerciseId]: answer }));
  };
  
  const isCorrect = (exerciseId: string) => {
    const exercise = exercises.find(e => e.id === exerciseId);
    if (!exercise) return false;
    const userAnswer = selectedAnswers[exerciseId];
    if (!userAnswer) return false;
    // Регистронезависимое сравнение
    return userAnswer.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
  };
  
  const getScore = (type: string) => {
    const typeExercises = exercises.filter(e => e.type === type);
    const correct = typeExercises.filter(e => isCorrect(e.id)).length;
    return { correct, total: typeExercises.length };
  };
  
  if (extractedTerms.length === 0) {
    return null;
  }
  
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Генерация упражнений</h2>
        <p className="text-gray-600 mt-2">
          Автоматическое создание обучающих материалов на основе извлеченных терминов
        </p>
      </div>
      
      {exercises.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Создайте упражнения</h3>
            <p className="text-gray-600 mb-6">
              На основе {extractedTerms.length} извлеченных терминов
            </p>
            <Button onClick={handleGenerate} size="lg">
              <BookOpen className="w-4 h-4 mr-2" />
              Сгенерировать упражнения
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Всего упражнений
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{exercises.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Типов упражнений
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">3</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Уникальных терминов
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {new Set(exercises.map(e => e.term)).size}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Exercises */}
          <Card>
            <CardHeader>
              <CardTitle>Упражнения</CardTitle>
              <CardDescription>
                Пройдите упражнения для проверки знаний терминологии
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="fill-blank" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="fill-blank">
                    Заполнение пропусков ({fillBlankExercises.length})
                  </TabsTrigger>
                  <TabsTrigger value="matching">
                    Сопоставление ({matchingExercises.length})
                  </TabsTrigger>
                  <TabsTrigger value="multiple-choice">
                    Множественный выбор ({multipleChoiceExercises.length})
                  </TabsTrigger>
                </TabsList>
                
                {/* Fill in the Blank */}
                <TabsContent value="fill-blank" className="space-y-4 mt-6">
                  <div className="mb-4">
                    <Badge variant="outline" className="text-sm">
                      Правильных ответов: {getScore('fill-blank').correct} / {getScore('fill-blank').total}
                    </Badge>
                  </div>
                  {fillBlankExercises.map((exercise, index) => (
                    <Card key={exercise.id}>
                      <CardHeader>
                        <CardTitle className="text-base">Вопрос {index + 1}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-gray-700">{exercise.question}</p>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Введите ответ..."
                          onChange={(e) => checkAnswer(exercise.id, e.target.value)}
                        />
                        {selectedAnswers[exercise.id] && (
                          <div className={`p-3 rounded-lg ${isCorrect(exercise.id) ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                            {isCorrect(exercise.id) ? (
                              <div className="flex items-center gap-2">
                                <CircleCheck className="w-4 h-4" />
                                <span>Правильно!</span>
                              </div>
                            ) : (
                              <div>
                                Правильный ответ: <strong>{exercise.correctAnswer}</strong>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditExercise(exercise)}>
                          <Edit className="w-4 h-4 mr-1" />
                          Редактировать
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteExercise(exercise.id)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          Удалить
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </TabsContent>
                
                {/* Matching */}
                <TabsContent value="matching" className="space-y-4 mt-6">
                  <div className="mb-4">
                    <Badge variant="outline" className="text-sm">
                      Правильных ответов: {getScore('matching').correct} / {getScore('matching').total}
                    </Badge>
                  </div>
                  {matchingExercises.map((exercise, index) => (
                    <Card key={exercise.id}>
                      <CardHeader>
                        <CardTitle className="text-base">Вопрос {index + 1}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="font-medium text-gray-700">{exercise.question}</p>
                        <div className="space-y-2">
                          {exercise.options?.map((option, idx) => (
                            <button
                              key={idx}
                              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                                selectedAnswers[exercise.id] === option
                                  ? 'border-blue-500 bg-blue-50'
                                  : 'border-gray-300 hover:bg-gray-50'
                              }`}
                              onClick={() => checkAnswer(exercise.id, option)}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                        {selectedAnswers[exercise.id] && (
                          <div className={`p-3 rounded-lg ${isCorrect(exercise.id) ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                            {isCorrect(exercise.id) ? (
                              <div className="flex items-center gap-2">
                                <CircleCheck className="w-4 h-4" />
                                <span>Правильно!</span>
                              </div>
                            ) : (
                              <div>
                                Попробуйте еще раз
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditExercise(exercise)}>
                          <Edit className="w-4 h-4 mr-1" />
                          Редактировать
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteExercise(exercise.id)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          Удалить
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </TabsContent>
                
                {/* Multiple Choice */}
                <TabsContent value="multiple-choice" className="space-y-4 mt-6">
                  <div className="mb-4">
                    <Badge variant="outline" className="text-sm">
                      Правильных ответов: {getScore('multiple-choice').correct} / {getScore('multiple-choice').total}
                    </Badge>
                  </div>
                  {multipleChoiceExercises.map((exercise, index) => (
                    <Card key={exercise.id}>
                      <CardHeader>
                        <CardTitle className="text-base">Вопрос {index + 1}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="font-medium text-gray-700">{exercise.question}</p>
                        <div className="space-y-2">
                          {exercise.options?.map((option, idx) => (
                            <button
                              key={idx}
                              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                                selectedAnswers[exercise.id] === option
                                  ? 'border-blue-500 bg-blue-50'
                                  : 'border-gray-300 hover:bg-gray-50'
                              }`}
                              onClick={() => checkAnswer(exercise.id, option)}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                        {selectedAnswers[exercise.id] && (
                          <div className={`p-3 rounded-lg ${isCorrect(exercise.id) ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                            {isCorrect(exercise.id) ? (
                              <div className="flex items-center gap-2">
                                <CircleCheck className="w-4 h-4" />
                                <span>Правильно!</span>
                              </div>
                            ) : (
                              <div>
                                Попробуйте еще раз
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditExercise(exercise)}>
                          <Edit className="w-4 h-4 mr-1" />
                          Редактировать
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteExercise(exercise.id)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          Удалить
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </TabsContent>
              </Tabs>
              
              <div className="mt-6 flex gap-3">
                <Button onClick={handleAddExercise} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Добавить упражнение
                </Button>
                <Button onClick={handleGenerate} variant="outline">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Пересоздать упражнения
                </Button>
                <Button onClick={() => navigate('/validate')}>
                  Перейти к валидации
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
      
      {exercises.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="py-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <strong>Совет:</strong> Упражнения генерируются автоматически на основе извлеченных 
              терминов и их контекстов из исходного текста.
            </div>
          </CardContent>
        </Card>
      )}
      
      <ExerciseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveExercise}
        exercise={editingExercise}
      />
    </div>
  );
}