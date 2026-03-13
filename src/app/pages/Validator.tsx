import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAppContext } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { calculateMetrics } from '../utils/textAnalysis';
import { toast } from 'sonner';
import { CircleCheck, XCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function Validator() {
  const navigate = useNavigate();
  const { extractedTerms, referenceTerms, setReferenceTerms, validationMetrics, setValidationMetrics } = useAppContext();
  const [referenceInput, setReferenceInput] = useState('');
  
  useEffect(() => {
    if (extractedTerms.length === 0) {
      toast.error('Сначала обработайте текст');
      navigate('/process');
    }
  }, [extractedTerms, navigate]);
  
  const handleValidate = async () => {
    if (!referenceInput.trim()) {
      toast.error('Введите референсные термины');
      return;
    }
    
    const refTerms = referenceInput
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    setReferenceTerms(refTerms);
    
    try {
      const metrics = await calculateMetrics(extractedTerms, refTerms);
      setValidationMetrics(metrics);
      toast.success('Валидация завершена');
    } catch (error) {
      toast.error('Ошибка валидации');
      console.error(error);
    }
  };
  
  const pieData = validationMetrics ? [
    { name: 'True Positives', value: validationMetrics.truePositives, color: '#10b981' },
    { name: 'False Positives', value: validationMetrics.falsePositives, color: '#f59e0b' },
    { name: 'False Negatives', value: validationMetrics.falseNegatives, color: '#ef4444' },
  ] : [];
  
  const getMetricColor = (value: number) => {
    if (value >= 0.8) return 'text-green-600';
    if (value >= 0.5) return 'text-yellow-600';
    return 'text-red-600';
  };
  
  const getMetricBadge = (value: number) => {
    if (value >= 0.8) return 'Отлично';
    if (value >= 0.5) return 'Хорошо';
    return 'Требует улучшения';
  };
  
  if (extractedTerms.length === 0) {
    return null;
  }
  
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Валидация и анализ</h2>
        <p className="text-gray-600 mt-2">
          Сравнение извлеченных терминов с эталонным списком
        </p>
      </div>
      
      {/* Input Reference Terms */}
      <Card>
        <CardHeader>
          <CardTitle>Эталонные термины</CardTitle>
          <CardDescription>
            Введите ожидаемые термины (по одному на строку) для сравнения
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reference-terms">Список эталонных терминов</Label>
            <Textarea
              id="reference-terms"
              placeholder="api&#10;algorithm&#10;database&#10;server&#10;..."
              className="min-h-[200px] font-mono text-sm"
              value={referenceInput}
              onChange={(e) => setReferenceInput(e.target.value)}
            />
            <p className="text-sm text-gray-500">
              {referenceInput.split('\n').filter(l => l.trim()).length} терминов введено
            </p>
          </div>
          <Button onClick={handleValidate}>
            <CircleCheck className="w-4 h-4 mr-2" />
            Выполнить валидацию
          </Button>
        </CardContent>
      </Card>
      
      {/* Validation Results */}
      {validationMetrics && (
        <>
          {/* Metrics Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Precision (Точность)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${getMetricColor(validationMetrics.precision)}`}>
                  {(validationMetrics.precision * 100).toFixed(1)}%
                </div>
                <Badge variant="outline" className="mt-2">
                  {getMetricBadge(validationMetrics.precision)}
                </Badge>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Recall (Полнота)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${getMetricColor(validationMetrics.recall)}`}>
                  {(validationMetrics.recall * 100).toFixed(1)}%
                </div>
                <Badge variant="outline" className="mt-2">
                  {getMetricBadge(validationMetrics.recall)}
                </Badge>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  F1 Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${getMetricColor(validationMetrics.f1)}`}>
                  {(validationMetrics.f1 * 100).toFixed(1)}%
                </div>
                <Badge variant="outline" className="mt-2">
                  {getMetricBadge(validationMetrics.f1)}
                </Badge>
              </CardContent>
            </Card>
          </div>
          
          {/* Detailed Metrics */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Детальная статистика</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CircleCheck className="w-5 h-5 text-green-600" />
                    <span className="font-medium">True Positives</span>
                  </div>
                  <span className="text-2xl font-bold text-green-600">
                    {validationMetrics.truePositives}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600" />
                    <span className="font-medium">False Positives</span>
                  </div>
                  <span className="text-2xl font-bold text-yellow-600">
                    {validationMetrics.falsePositives}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="font-medium">False Negatives</span>
                  </div>
                  <span className="text-2xl font-bold text-red-600">
                    {validationMetrics.falseNegatives}
                  </span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Распределение результатов</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          
          {/* Interpretation */}
          <Card>
            <CardHeader>
              <CardTitle>Интерпретация метрик</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="font-semibold text-blue-900 mb-2">Precision (Точность)</p>
                <p className="text-blue-800">
                  Показывает, какая доля извлеченных терминов действительно является релевантными. 
                  Высокая точность означает мало ложных срабатываний.
                </p>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="font-semibold text-green-900 mb-2">Recall (Полнота)</p>
                <p className="text-green-800">
                  Показывает, какую долю всех релевантных терминов удалось извлечь. 
                  Высокая полнота означает, что система нашла большинство важных терминов.
                </p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="font-semibold text-purple-900 mb-2">F1 Score</p>
                <p className="text-purple-800">
                  Гармоническое среднее между точностью и полнотой. Балансирует оба показателя 
                  и дает общую оценку качества извлечения терминов.
                </p>
              </div>
            </CardContent>
          </Card>
          
          <div className="flex gap-3">
            <Button onClick={handleValidate} variant="outline">
              <CircleCheck className="w-4 h-4 mr-2" />
              Повторить валидацию
            </Button>
            <Button onClick={() => navigate('/export')}>
              Экспортировать результаты
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </>
      )}
      
      {!validationMetrics && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="py-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <strong>Подсказка:</strong> Введите эталонные термины, которые должны были быть 
              извлечены из текста. Это позволит оценить качество работы системы.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
