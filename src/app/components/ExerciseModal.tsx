import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Exercise } from '../context/AppContext';

interface ExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (exercise: Exercise) => void;
  exercise?: Exercise | null;
}

export const ExerciseModal: React.FC<ExerciseModalProps> = ({ isOpen, onClose, onSave, exercise }) => {
  const [type, setType] = useState<'fill-blank' | 'matching' | 'multiple-choice'>('fill-blank');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [term, setTerm] = useState('');

  useEffect(() => {
    if (exercise) {
      setType(exercise.type);
      setQuestion(exercise.question);
      setOptions(exercise.options || []);
      setCorrectAnswer(exercise.correctAnswer);
      setTerm(exercise.term || '');
    } else {
      setType('fill-blank');
      setQuestion('');
      setOptions([]);
      setCorrectAnswer('');
      setTerm('');
    }
  }, [exercise, isOpen]);

  const handleSave = () => {
    const newExercise: Exercise = {
      id: exercise?.id || Date.now().toString(),
      type,
      question,
      options: type !== 'fill-blank' ? options : undefined,
      correctAnswer,
      term,
    };
    onSave(newExercise);
    onClose();
  };

  const addOption = () => {
    setOptions([...options, '']);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{exercise ? 'Редактировать упражнение' : 'Создать упражнение'}</DialogTitle>
          <DialogDescription>
            Заполните поля для создания или редактирования упражнения.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">
              Тип
            </Label>
            <Select value={type} onValueChange={(value: any) => setType(value)}>
              <SelectTrigger className="col-span-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fill-blank">Заполнение пропусков</SelectItem>
                <SelectItem value="matching">Сопоставление</SelectItem>
                <SelectItem value="multiple-choice">Множественный выбор</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="term" className="text-right">
              Термин
            </Label>
            <Input
              id="term"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="col-span-3"
              placeholder="Связанный термин (опционально)"
            />
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="question" className="text-right pt-2">
              Вопрос
            </Label>
            <Textarea
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="col-span-3"
              placeholder="Текст вопроса"
            />
          </div>
          {type !== 'fill-blank' && (
            <div className="grid grid-cols-4 items-start gap-4">
              <Label className="text-right pt-2">
                Варианты
              </Label>
              <div className="col-span-3 space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Вариант ${index + 1}`}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeOption(index)}
                    >
                      Удалить
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={addOption}>
                  Добавить вариант
                </Button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="correctAnswer" className="text-right">
              Правильный ответ
            </Label>
            <Input
              id="correctAnswer"
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value)}
              className="col-span-3"
              placeholder="Правильный ответ"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Отмена
          </Button>
          <Button type="button" onClick={handleSave}>
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};